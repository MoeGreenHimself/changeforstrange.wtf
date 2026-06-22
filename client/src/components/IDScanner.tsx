import { useState, useRef } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { trpc } from '@/lib/trpc';
import {
  Upload,
  Loader2,
  AlertCircle,
  Check,
  Camera,
  X,
  Shield,
} from 'lucide-react';
import Tesseract from 'tesseract.js';

interface IDScannerProps {
  onVerified: (data: { age: number; verified: boolean; documentType: string }) => void;
  onSkip?: () => void;
}

export function IDScanner({ onVerified, onSkip }: IDScannerProps) {
  const [idFile, setIdFile] = useState<File | null>(null);
  const [idPreview, setIdPreview] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<{
    age: number;
    dob: string;
    documentType: string;
    verified: boolean;
    confidence: number;
  } | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const submitVerificationMutation = trpc.verifications.submitVerification.useMutation({
    onSuccess: () => {
      toast.success('ID verified successfully! You can now proceed.');
      if (scanResult) {
        onVerified({
          age: scanResult.age,
          verified: true,
          documentType: scanResult.documentType,
        });
      }
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to verify ID');
    },
  });

  const extractDateOfBirth = (text: string): string | null => {
    // Common date patterns in IDs
    const patterns = [
      /(\d{1,2}[-\/]\d{1,2}[-\/]\d{2,4})/g, // DD/MM/YYYY or MM/DD/YYYY
      /(\d{4}[-\/]\d{1,2}[-\/]\d{1,2})/g, // YYYY/MM/DD
      /DOB[:\s]+(\d{1,2}[-\/]\d{1,2}[-\/]\d{2,4})/gi,
      /DATE OF BIRTH[:\s]+(\d{1,2}[-\/]\d{1,2}[-\/]\d{2,4})/gi,
    ];

    for (const pattern of patterns) {
      const matches = text.match(pattern);
      if (matches && matches.length > 0) {
        return matches[0];
      }
    }
    return null;
  };

  const calculateAge = (dobString: string): number | null => {
    try {
      // Parse various date formats
      let dob: Date | null = null;

      // Try YYYY-MM-DD format
      if (/^\d{4}[-\/]\d{1,2}[-\/]\d{1,2}$/.test(dobString)) {
        dob = new Date(dobString);
      }
      // Try DD/MM/YYYY or MM/DD/YYYY format
      else if (/^\d{1,2}[-\/]\d{1,2}[-\/]\d{2,4}$/.test(dobString)) {
        const parts = dobString.split(/[-\/]/);
        const day = parseInt(parts[0]);
        const month = parseInt(parts[1]);
        const year = parseInt(parts[2]);

        // If year is 2 digits, convert to 4 digits
        const fullYear = year < 100 ? (year < 30 ? 2000 + year : 1900 + year) : year;

        // Try MM/DD/YYYY first (US format)
        dob = new Date(fullYear, month - 1, day);

        // If the date is in the future, try DD/MM/YYYY format
        if (dob > new Date()) {
          dob = new Date(fullYear, day - 1, month);
        }
      }

      if (!dob || isNaN(dob.getTime())) {
        return null;
      }

      const today = new Date();
      let age = today.getFullYear() - dob.getFullYear();
      const monthDiff = today.getMonth() - dob.getMonth();

      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
        age--;
      }

      return age >= 0 && age <= 150 ? age : null;
    } catch (error) {
      console.error('Error calculating age:', error);
      return null;
    }
  };

  const detectDocumentType = (text: string): string => {
    const upperText = text.toUpperCase();

    if (
      upperText.includes('PASSPORT') ||
      upperText.includes('PASAPORT')
    ) {
      return 'passport';
    }
    if (
      upperText.includes('DRIVER') ||
      upperText.includes('LICENSE') ||
      upperText.includes('DRIVING')
    ) {
      return 'drivers_license';
    }
    if (
      upperText.includes('NATIONAL ID') ||
      upperText.includes('IDENTITY') ||
      upperText.includes('CARTE') ||
      upperText.includes('CEDULA')
    ) {
      return 'national_id';
    }

    return 'unknown';
  };

  const handleFileSelect = async (file: File) => {
    if (file.size > 10 * 1024 * 1024) {
      toast.error('File size must be less than 10MB');
      return;
    }

    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file');
      return;
    }

    setIdFile(file);

    const reader = new FileReader();
    reader.onload = (e) => {
      setIdPreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleScanID = async () => {
    if (!idFile || !idPreview) {
      toast.error('Please select an ID image');
      return;
    }

    setIsScanning(true);
    try {
      // Use Tesseract.js to extract text from ID
      const result = await Tesseract.recognize(idPreview, 'eng', {
        logger: (m) => {
          if (m.status === 'recognizing text') {
            console.log(`Scanning: ${Math.round(m.progress * 100)}%`);
          }
        },
      });

      const extractedText = result.data.text;
      console.log('Extracted text:', extractedText);

      // Extract DOB and calculate age
      const dobString = extractDateOfBirth(extractedText);
      if (!dobString) {
        toast.error('Could not find date of birth on ID. Please ensure the ID is clear and legible.');
        setIsScanning(false);
        return;
      }

      const age = calculateAge(dobString);
      if (age === null) {
        toast.error('Could not parse date of birth. Please check your ID.');
        setIsScanning(false);
        return;
      }

      if (age < 18) {
        toast.error(`You must be 18 years or older. Your ID shows you are ${age} years old.`);
        setIsScanning(false);
        return;
      }

      const documentType = detectDocumentType(extractedText);

      setScanResult({
        age,
        dob: dobString,
        documentType,
        verified: true,
        confidence: result.data.confidence || 0,
      });

      toast.success(`Age verified! You are ${age} years old.`);
    } catch (error) {
      console.error('Scanning error:', error);
      toast.error('Failed to scan ID. Please try again or upload a clearer image.');
    } finally {
      setIsScanning(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(true);
  };

  const handleDragLeave = () => {
    setDragActive(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  // Show scan result confirmation
  if (scanResult) {
    return (
      <Card className="bg-gradient-to-br from-green-500/10 to-green-600/10 border-green-500/30 p-12 max-w-2xl mx-auto">
        <div className="space-y-8 text-center">
          <div className="w-20 h-20 rounded-full bg-green-500/20 border-2 border-green-500 flex items-center justify-center mx-auto">
            <Check className="w-10 h-10 text-green-400" />
          </div>

          <div>
            <h2 className="text-3xl font-black text-white mb-2">Age Verified!</h2>
            <p className="text-xl text-gray-300">
              Your ID has been successfully scanned and verified.
            </p>
          </div>

          <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-6 space-y-3 text-left">
            <div className="flex justify-between items-center">
              <span className="text-gray-300">Age:</span>
              <span className="text-xl font-bold text-green-400">{scanResult.age} years old</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-300">Document Type:</span>
              <span className="text-gray-300 capitalize">{scanResult.documentType.replace('_', ' ')}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-300">Confidence:</span>
              <span className="text-gray-300">{Math.round(scanResult.confidence)}%</span>
            </div>
          </div>

          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => {
                setScanResult(null);
                setIdFile(null);
                setIdPreview(null);
              }}
              className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-800"
            >
              Rescan
            </Button>
            <Button
              onClick={() => {
                if (scanResult) {
                  onVerified({
                    age: scanResult.age,
                    verified: true,
                    documentType: scanResult.documentType,
                  });
                }
              }}
              disabled={submitVerificationMutation.isPending}
              className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-gray-700 text-white font-bold"
            >
              {submitVerificationMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  Confirming...
                </>
              ) : (
                'Confirm & Continue'
              )}
            </Button>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card className="bg-gradient-to-br from-blue-500/10 to-blue-600/10 border-blue-500/30 p-12 max-w-2xl mx-auto">
      <div className="space-y-8">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-16 h-16 rounded-full bg-blue-500/20 border-2 border-blue-500 flex items-center justify-center mx-auto">
            <Camera className="w-8 h-8 text-blue-400" />
          </div>
          <h2 className="text-3xl font-black text-white">ID Verification & Age Check</h2>
          <p className="text-lg text-gray-300">
            Upload your government-issued ID for instant age verification
          </p>
        </div>

        {/* Requirements */}
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-6 space-y-3">
          <h3 className="font-bold text-white flex items-center gap-2">
            <Shield className="w-5 h-5 text-blue-400" />
            Accepted Documents
          </h3>
          <ul className="space-y-2 text-sm text-gray-300">
            <li className="flex items-center gap-2">
              <Check className="w-4 h-4 text-blue-400" />
              Passport
            </li>
            <li className="flex items-center gap-2">
              <Check className="w-4 h-4 text-blue-400" />
              Driver's License
            </li>
            <li className="flex items-center gap-2">
              <Check className="w-4 h-4 text-blue-400" />
              National ID Card
            </li>
            <li className="flex items-center gap-2">
              <Check className="w-4 h-4 text-blue-400" />
              Clear photo of both sides
            </li>
          </ul>
        </div>

        {/* File Upload */}
        <div className="space-y-3">
          <label className="text-sm font-bold text-white">Upload ID Document</label>

          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
              dragActive
                ? 'border-blue-500 bg-blue-500/10'
                : 'border-gray-600 hover:border-gray-500'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              id="id-file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFileSelect(file);
              }}
              className="hidden"
            />

            {idPreview ? (
              <div className="space-y-3">
                <img src={idPreview} alt="ID preview" className="max-h-48 mx-auto rounded" />
                <p className="text-sm text-gray-400">{idFile?.name}</p>
              </div>
            ) : (
              <label htmlFor="id-file" className="cursor-pointer space-y-2">
                <Upload className="w-8 h-8 mx-auto text-blue-400" />
                <div>
                  <p className="font-bold text-white">Drag and drop your ID here</p>
                  <p className="text-sm text-gray-400">or click to browse (PNG, JPG - Max 10MB)</p>
                </div>
              </label>
            )}
          </div>
        </div>

        {/* Privacy Notice */}
        <div className="bg-blue-500/5 border border-blue-500/20 rounded-lg p-4">
          <p className="text-xs text-gray-400">
            Your ID is scanned locally using AI technology. We extract only your age and verify you are 18+. Your personal information is never stored or shared.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={() => {
              setIdFile(null);
              setIdPreview(null);
            }}
            disabled={!idFile || isScanning}
            className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-800"
          >
            Clear
          </Button>
          <Button
            onClick={handleScanID}
            disabled={!idFile || isScanning}
            className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 text-white font-bold"
          >
            {isScanning ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                Scanning...
              </>
            ) : (
              'Scan & Verify Age'
            )}
          </Button>
        </div>

        {/* Skip Option */}
        {onSkip && (
          <div className="text-center">
            <p className="text-sm text-gray-400 mb-2">
              You can verify your ID later from your settings
            </p>
            <Button
              variant="ghost"
              onClick={onSkip}
              className="text-gray-400 hover:text-gray-300"
            >
              Skip for Now
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
}
