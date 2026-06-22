import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Upload,
  AlertCircle,
  CheckCircle,
  FileText,
  Shield,
  Eye,
  Send,
  X,
  Info,
} from 'lucide-react';

interface MerchandiseSubmission {
  id: string;
  productName: string;
  description: string;
  price: number;
  image: string;
  externalLink: string;
  category: string;
  creatorId: string;
  submittedAt: number;
  status: 'draft' | 'submitted' | 'approved' | 'rejected' | 'appealed';
  rejectionReason?: string;
  appealMessage?: string;
}

interface BrandGuidelinesChecklist {
  noOffensiveContent: boolean;
  noCounterfeitProducts: boolean;
  noConflictingBrands: boolean;
  noAdultContent: boolean;
  noPoliticalContent: boolean;
  noHateSpeech: boolean;
  noViolenceContent: boolean;
  noMisleadingClaims: boolean;
  appropriatePricing: boolean;
  qualityStandards: boolean;
}

interface MerchandiseSubmissionFormProps {
  creatorId?: string;
  onSubmit?: (submission: MerchandiseSubmission) => void;
  onDraft?: (submission: MerchandiseSubmission) => void;
}

export function MerchandiseSubmissionForm({
  creatorId = '1',
  onSubmit,
  onDraft,
}: MerchandiseSubmissionFormProps) {
  const [step, setStep] = useState<'info' | 'guidelines' | 'review' | 'submitted'>('info');
  const [formData, setFormData] = useState({
    productName: '',
    description: '',
    price: 0,
    image: '',
    externalLink: '',
    category: 'Apparel',
  });

  const [guidelines, setGuidelines] = useState<BrandGuidelinesChecklist>({
    noOffensiveContent: false,
    noCounterfeitProducts: false,
    noConflictingBrands: false,
    noAdultContent: false,
    noPoliticalContent: false,
    noHateSpeech: false,
    noViolenceContent: false,
    noMisleadingClaims: false,
    appropriatePricing: false,
    qualityStandards: false,
  });

  const allGuidelinesAccepted = Object.values(guidelines).every((v) => v === true);

  const handleSubmit = () => {
    if (!allGuidelinesAccepted) {
      alert('Please accept all brand guidelines before submitting');
      return;
    }

    const submission: MerchandiseSubmission = {
      id: Date.now().toString(),
      ...formData,
      creatorId,
      submittedAt: Date.now(),
      status: 'submitted',
    };

    onSubmit?.(submission);
    setStep('submitted');
  };

  const handleSaveDraft = () => {
    const submission: MerchandiseSubmission = {
      id: Date.now().toString(),
      ...formData,
      creatorId,
      submittedAt: Date.now(),
      status: 'draft',
    };

    onDraft?.(submission);
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-black text-white flex items-center gap-2">
          <Upload className="w-8 h-8 text-blue-400" />
          Submit Merchandise
        </h1>
        <p className="text-gray-400">
          Add a new product to your merchandise showcase. All submissions are reviewed for brand integrity.
        </p>
      </div>

      {/* Progress Steps */}
      <div className="flex gap-2">
        {(['info', 'guidelines', 'review', 'submitted'] as const).map((s, idx) => (
          <div key={s} className="flex items-center gap-2">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                step === s
                  ? 'bg-blue-600 text-white'
                  : ['info', 'guidelines', 'review'].includes(step) &&
                      ['info', 'guidelines', 'review'].indexOf(step) > idx
                    ? 'bg-green-600 text-white'
                    : 'bg-gray-700 text-gray-400'
              }`}
            >
              {idx + 1}
            </div>
            {idx < 3 && <div className="w-4 h-0.5 bg-gray-700" />}
          </div>
        ))}
      </div>

      {/* Step 1: Product Information */}
      {step === 'info' && (
        <Card className="bg-gray-900 border-gray-800 p-6 space-y-4">
          <h2 className="text-xl font-bold text-white">Product Information</h2>

          <div>
            <label className="block text-white font-bold mb-2">Product Name</label>
            <input
              type="text"
              value={formData.productName}
              onChange={(e) => setFormData({ ...formData, productName: e.target.value })}
              placeholder="e.g., Luna Starlight Hoodie"
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-white font-bold mb-2">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Describe your product, materials, and unique features"
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none h-24"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-white font-bold mb-2">Price</label>
              <div className="flex gap-2">
                <span className="bg-gray-800 rounded-lg px-3 py-3 text-gray-400">$</span>
                <input
                  type="number"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) })}
                  placeholder="0.00"
                  step="0.01"
                  className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-white font-bold mb-2">Category</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:border-blue-500 focus:outline-none"
              >
                <option>Apparel</option>
                <option>Drinkware</option>
                <option>Accessories</option>
                <option>Digital</option>
                <option>Other</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-white font-bold mb-2">Product Image</label>
            <div className="border-2 border-dashed border-gray-700 rounded-lg p-6 text-center hover:border-gray-600 transition-all">
              <Upload className="w-8 h-8 text-gray-600 mx-auto mb-2" />
              <p className="text-gray-400 text-sm mb-2">Upload product image</p>
              <Button variant="outline" className="border-gray-600 text-gray-300">
                Choose File
              </Button>
            </div>
          </div>

          <div>
            <label className="block text-white font-bold mb-2">External Link</label>
            <input
              type="url"
              value={formData.externalLink}
              onChange={(e) => setFormData({ ...formData, externalLink: e.target.value })}
              placeholder="https://merch.example.com/product"
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div className="flex gap-3">
            <Button
              onClick={() => setStep('guidelines')}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold"
            >
              Next: Brand Guidelines
            </Button>
            <Button
              onClick={handleSaveDraft}
              variant="outline"
              className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-800"
            >
              Save Draft
            </Button>
          </div>
        </Card>
      )}

      {/* Step 2: Brand Guidelines */}
      {step === 'guidelines' && (
        <Card className="bg-gray-900 border-gray-800 p-6 space-y-4">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Shield className="w-6 h-6 text-blue-400" />
            Brand Integrity & Guidelines
          </h2>

          <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4 mb-4">
            <p className="text-sm text-gray-300">
              By submitting merchandise, you confirm that your product complies with STRANGE's brand values and ethical standards. All submissions are reviewed by our moderation team.
            </p>
          </div>

          <div className="space-y-3">
            {[
              {
                key: 'noOffensiveContent',
                label: 'No Offensive Content',
                description: 'Product does not contain offensive, discriminatory, or derogatory language/imagery',
              },
              {
                key: 'noCounterfeitProducts',
                label: 'No Counterfeit Products',
                description: 'Product is original and not a counterfeit of another brand',
              },
              {
                key: 'noConflictingBrands',
                label: 'No Competing Brand Conflicts',
                description: 'Product does not promote competing adult platforms or conflicting services',
              },
              {
                key: 'noAdultContent',
                label: 'Appropriate Content Only',
                description: 'Product is suitable for general audiences (no explicit adult content)',
              },
              {
                key: 'noPoliticalContent',
                label: 'No Political Content',
                description: 'Product does not promote political candidates or divisive political content',
              },
              {
                key: 'noHateSpeech',
                label: 'No Hate Speech',
                description: 'Product does not contain hate speech or promote discrimination',
              },
              {
                key: 'noViolenceContent',
                label: 'No Violence Content',
                description: 'Product does not glorify or promote violence',
              },
              {
                key: 'noMisleadingClaims',
                label: 'No Misleading Claims',
                description: 'Product claims are accurate and not misleading to consumers',
              },
              {
                key: 'appropriatePricing',
                label: 'Appropriate Pricing',
                description: 'Product price is fair and not exploitative',
              },
              {
                key: 'qualityStandards',
                label: 'Quality Standards',
                description: 'Product meets reasonable quality standards for its category',
              },
            ].map((guideline) => (
              <label
                key={guideline.key}
                className="flex items-start gap-3 p-3 bg-gray-800/50 rounded-lg hover:bg-gray-800 transition-all cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={guidelines[guideline.key as keyof BrandGuidelinesChecklist]}
                  onChange={(e) =>
                    setGuidelines({
                      ...guidelines,
                      [guideline.key]: e.target.checked,
                    })
                  }
                  className="w-5 h-5 mt-0.5 accent-blue-600"
                />
                <div className="flex-1">
                  <p className="font-bold text-white">{guideline.label}</p>
                  <p className="text-xs text-gray-400">{guideline.description}</p>
                </div>
              </label>
            ))}
          </div>

          <div className="flex gap-3">
            <Button
              onClick={() => setStep('review')}
              disabled={!allGuidelinesAccepted}
              className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 disabled:text-gray-500 text-white font-bold"
            >
              Next: Review & Submit
            </Button>
            <Button
              onClick={() => setStep('info')}
              variant="outline"
              className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-800"
            >
              Back
            </Button>
          </div>
        </Card>
      )}

      {/* Step 3: Review */}
      {step === 'review' && (
        <Card className="bg-gray-900 border-gray-800 p-6 space-y-4">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Eye className="w-6 h-6 text-blue-400" />
            Review Your Submission
          </h2>

          <div className="space-y-4">
            <div className="bg-gray-800/50 rounded-lg p-4">
              <p className="text-sm text-gray-400 mb-1">Product Name</p>
              <p className="text-white font-bold">{formData.productName}</p>
            </div>

            <div className="bg-gray-800/50 rounded-lg p-4">
              <p className="text-sm text-gray-400 mb-1">Description</p>
              <p className="text-white">{formData.description}</p>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="bg-gray-800/50 rounded-lg p-4">
                <p className="text-sm text-gray-400 mb-1">Price</p>
                <p className="text-white font-bold text-lg">${formData.price.toFixed(2)}</p>
              </div>
              <div className="bg-gray-800/50 rounded-lg p-4">
                <p className="text-sm text-gray-400 mb-1">Category</p>
                <p className="text-white font-bold">{formData.category}</p>
              </div>
              <div className="bg-gray-800/50 rounded-lg p-4">
                <p className="text-sm text-gray-400 mb-1">Status</p>
                <p className="text-yellow-400 font-bold">Pending Review</p>
              </div>
            </div>
          </div>

          <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4">
            <div className="flex gap-2 items-start">
              <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-green-400 mb-1">Ready for Submission</p>
                <p className="text-sm text-gray-300">
                  Your product has passed all brand integrity checks and is ready to be reviewed by our moderation team.
                </p>
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <Button
              onClick={handleSubmit}
              className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold gap-2"
            >
              <Send className="w-4 h-4" />
              Submit for Approval
            </Button>
            <Button
              onClick={() => setStep('guidelines')}
              variant="outline"
              className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-800"
            >
              Back
            </Button>
          </div>
        </Card>
      )}

      {/* Step 4: Submitted */}
      {step === 'submitted' && (
        <Card className="bg-gray-900 border-gray-800 p-6 space-y-4 text-center">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 rounded-full bg-green-500/20 border-2 border-green-500 flex items-center justify-center">
              <CheckCircle className="w-8 h-8 text-green-400" />
            </div>
          </div>

          <h2 className="text-2xl font-black text-white">Submission Received</h2>
          <p className="text-gray-400">
            Your merchandise submission has been received and is now under review by our moderation team.
          </p>

          <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4 text-left">
            <p className="text-sm text-gray-300 mb-2">
              <strong>What happens next:</strong>
            </p>
            <ul className="text-sm text-gray-400 space-y-1 list-disc list-inside">
              <li>Our team will review your product within 24-48 hours</li>
              <li>You'll receive an email notification with the decision</li>
              <li>If approved, your product will appear on your profile</li>
              <li>If rejected, you can appeal the decision with additional information</li>
            </ul>
          </div>

          <Button
            onClick={() => {
              setStep('info');
              setFormData({
                productName: '',
                description: '',
                price: 0,
                image: '',
                externalLink: '',
                category: 'Apparel',
              });
            }}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold"
          >
            Submit Another Product
          </Button>
        </Card>
      )}
    </div>
  );
}
