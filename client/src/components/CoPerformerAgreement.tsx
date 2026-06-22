import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  FileText,
  CheckCircle,
  XCircle,
  Clock,
  Download,
  Send,
  AlertCircle,
  Signature,
  Eye,
  Lock,
  Unlock,
} from 'lucide-react';

interface AgreementTerms {
  id: string;
  performer1Name: string;
  performer1Id: string;
  performer2Name: string;
  performer2Id: string;
  collaborationType: 'duet' | 'collab' | 'joint-stream';
  contentTitle: string;
  contentDescription: string;
  performer1Share: number;
  performer2Share: number;
  termsAndConditions: string;
  paymentTerms: string;
  status: 'draft' | 'pending_signature' | 'signed' | 'completed';
  performer1SignedAt?: number;
  performer2SignedAt?: number;
  createdAt: number;
  completedAt?: number;
}

const mockAgreement: AgreementTerms = {
  id: 'agr-001',
  performer1Name: 'Luna Starlight',
  performer1Id: '1',
  performer2Name: 'You',
  performer2Id: '2',
  collaborationType: 'joint-stream',
  contentTitle: 'Epic Collab Stream - Luna & Partner',
  contentDescription:
    'A 3-hour joint live stream featuring music, games, and exclusive content from both creators.',
  performer1Share: 50,
  performer2Share: 50,
  termsAndConditions: `1. COLLABORATION AGREEMENT

This Co-Performer Agreement ("Agreement") is entered into as of the date of signature between the performers listed above.

2. SCOPE OF COLLABORATION
The performers agree to collaborate on the following content: Epic Collab Stream - Luna & Partner

3. REVENUE SHARING
- Performer 1 receives 50% of all revenue generated
- Performer 2 receives 50% of all revenue generated
- Platform retains 10% for operational costs

4. CONTENT RIGHTS
- Both performers retain rights to their individual performances
- The collaborative content is jointly owned
- Either performer may use clips for promotional purposes with attribution

5. EXCLUSIVITY
- Performers agree not to collaborate with direct competitors during the collaboration period
- Performers may collaborate with other creators

6. DISPUTE RESOLUTION
- Any disputes shall be resolved through mediation
- If mediation fails, disputes go to binding arbitration

7. TERMINATION
- Either party may terminate with 30 days written notice
- Earned revenues are paid out upon termination`,
  paymentTerms: `PAYMENT TERMS

1. PAYMENT SCHEDULE
- Payments are processed monthly
- Minimum threshold: $10 USD
- Processing time: 5-7 business days

2. PAYMENT METHOD
- Direct bank transfer
- PayPal
- Crypto wallet (ETH, USDC)

3. TAX RESPONSIBILITY
- Each performer is responsible for their own tax obligations
- Platform provides tax documentation as needed

4. CHARGEBACKS
- Chargebacks may result in account suspension
- Repeated chargebacks may result in permanent ban`,
  status: 'pending_signature',
  performer1SignedAt: Date.now() - 86400000,
  createdAt: Date.now() - 172800000,
};

interface CoPerformerAgreementProps {
  agreement?: AgreementTerms;
  currentPerformerId?: string;
  onSign?: (agreementId: string, performerId: string) => void;
  onReject?: (agreementId: string, performerId: string, reason: string) => void;
}

export function CoPerformerAgreement({
  agreement = mockAgreement,
  currentPerformerId = '2',
  onSign,
  onReject,
}: CoPerformerAgreementProps) {
  const [showFullTerms, setShowFullTerms] = useState(false);
  const [showSignatureForm, setShowSignatureForm] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectForm, setShowRejectForm] = useState(false);

  const isCurrentPerformer1 = currentPerformerId === agreement.performer1Id;
  const currentPerformerName = isCurrentPerformer1
    ? agreement.performer1Name
    : agreement.performer2Name;
  const otherPerformerName = isCurrentPerformer1
    ? agreement.performer2Name
    : agreement.performer1Name;
  const hasCurrentPerformerSigned = isCurrentPerformer1
    ? !!agreement.performer1SignedAt
    : !!agreement.performer2SignedAt;
  const hasOtherPerformerSigned = isCurrentPerformer1
    ? !!agreement.performer2SignedAt
    : !!agreement.performer1SignedAt;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <h2 className="text-3xl font-black text-white flex items-center gap-2">
          <FileText className="w-8 h-8 text-blue-400" />
          Co-Performer Agreement
        </h2>
        <p className="text-gray-400">
          Review and sign the collaboration agreement with {otherPerformerName}
        </p>
      </div>

      {/* Agreement Status */}
      <Card className="bg-gray-900 border-gray-800 p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          {/* Performer 1 Status */}
          <div>
            <p className="text-sm text-gray-400 mb-2">Performer 1: {agreement.performer1Name}</p>
            <div className="flex items-center gap-2">
              {agreement.performer1SignedAt ? (
                <>
                  <CheckCircle className="w-5 h-5 text-green-400" />
                  <p className="text-sm text-green-400 font-bold">Signed</p>
                  <p className="text-xs text-gray-500">
                    {new Date(agreement.performer1SignedAt).toLocaleDateString()}
                  </p>
                </>
              ) : (
                <>
                  <Clock className="w-5 h-5 text-yellow-400" />
                  <p className="text-sm text-yellow-400 font-bold">Pending</p>
                </>
              )}
            </div>
          </div>

          {/* Performer 2 Status */}
          <div>
            <p className="text-sm text-gray-400 mb-2">Performer 2: {agreement.performer2Name}</p>
            <div className="flex items-center gap-2">
              {agreement.performer2SignedAt ? (
                <>
                  <CheckCircle className="w-5 h-5 text-green-400" />
                  <p className="text-sm text-green-400 font-bold">Signed</p>
                  <p className="text-xs text-gray-500">
                    {new Date(agreement.performer2SignedAt).toLocaleDateString()}
                  </p>
                </>
              ) : (
                <>
                  <Clock className="w-5 h-5 text-yellow-400" />
                  <p className="text-sm text-yellow-400 font-bold">Pending</p>
                </>
              )}
            </div>
          </div>
        </div>
      </Card>

      {/* Collaboration Details */}
      <Card className="bg-gray-900 border-gray-800 p-6">
        <h3 className="text-lg font-bold text-white mb-4">Collaboration Details</h3>
        <div className="space-y-4">
          <div>
            <p className="text-gray-400 text-sm mb-1">Content Title</p>
            <p className="text-white font-bold">{agreement.contentTitle}</p>
          </div>

          <div>
            <p className="text-gray-400 text-sm mb-1">Description</p>
            <p className="text-gray-300">{agreement.contentDescription}</p>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="bg-gray-800/50 rounded-lg p-3">
              <p className="text-xs text-gray-400 mb-1">Type</p>
              <p className="font-bold text-white capitalize">{agreement.collaborationType}</p>
            </div>
            <div className="bg-gray-800/50 rounded-lg p-3">
              <p className="text-xs text-gray-400 mb-1">{agreement.performer1Name}'s Share</p>
              <p className="font-bold text-green-400">{agreement.performer1Share}%</p>
            </div>
            <div className="bg-gray-800/50 rounded-lg p-3">
              <p className="text-xs text-gray-400 mb-1">{agreement.performer2Name}'s Share</p>
              <p className="font-bold text-blue-400">{agreement.performer2Share}%</p>
            </div>
          </div>
        </div>
      </Card>

      {/* Terms & Conditions Preview */}
      <Card className="bg-gray-900 border-gray-800 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-white">Terms & Conditions</h3>
          <button
            onClick={() => setShowFullTerms(!showFullTerms)}
            className="text-blue-400 hover:text-blue-300 font-bold text-sm flex items-center gap-1"
          >
            <Eye className="w-4 h-4" />
            {showFullTerms ? 'Hide' : 'View Full'}
          </button>
        </div>

        {showFullTerms ? (
          <div className="bg-gray-800/50 rounded-lg p-4 max-h-96 overflow-y-auto">
            <p className="text-sm text-gray-300 whitespace-pre-wrap font-mono">
              {agreement.termsAndConditions}
            </p>
          </div>
        ) : (
          <div className="bg-gray-800/50 rounded-lg p-4">
            <p className="text-sm text-gray-300 line-clamp-3">
              {agreement.termsAndConditions}
            </p>
            <p className="text-xs text-gray-500 mt-2">Click "View Full" to read the complete terms</p>
          </div>
        )}
      </Card>

      {/* Payment Terms Preview */}
      <Card className="bg-gray-900 border-gray-800 p-6">
        <h3 className="text-lg font-bold text-white mb-4">Payment Terms</h3>
        <div className="bg-gray-800/50 rounded-lg p-4">
          <p className="text-sm text-gray-300 line-clamp-3">{agreement.paymentTerms}</p>
          <p className="text-xs text-gray-500 mt-2">Review full payment terms before signing</p>
        </div>
      </Card>

      {/* Important Notice */}
      <Card className="bg-blue-500/10 border-blue-500/30 p-4">
        <p className="text-sm text-blue-300 flex items-start gap-2">
          <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <span>
            By signing this agreement, you legally commit to the terms outlined. This is a binding
            contract. Review all terms carefully before signing.
          </span>
        </p>
      </Card>

      {/* Actions */}
      {!hasCurrentPerformerSigned ? (
        <div className="space-y-3">
          <Button
            onClick={() => setShowSignatureForm(true)}
            className="w-full bg-green-600 hover:bg-green-700 text-white font-bold gap-2 py-3"
          >
            <Signature className="w-5 h-5" />
            Sign Agreement
          </Button>

          <Button
            onClick={() => setShowRejectForm(true)}
            variant="outline"
            className="w-full border-red-600/50 text-red-400 hover:bg-red-500/10 font-bold"
          >
            <XCircle className="w-5 h-5" />
            Reject Agreement
          </Button>
        </div>
      ) : (
        <Card className="bg-green-500/10 border-green-500/30 p-4">
          <p className="text-green-300 flex items-center gap-2 font-bold">
            <CheckCircle className="w-5 h-5" />
            You have signed this agreement
          </p>
        </Card>
      )}

      {/* Signature Form Modal */}
      {showSignatureForm && (
        <Card className="bg-gray-900 border-gray-800 p-6 fixed inset-0 m-4 max-w-2xl mx-auto my-auto z-50">
          <h3 className="text-2xl font-bold text-white mb-4">Sign Agreement</h3>

          <div className="space-y-4 mb-6">
            <div>
              <label className="block text-white font-bold mb-2">Full Name</label>
              <input
                type="text"
                placeholder="Enter your full name"
                defaultValue={currentPerformerName}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500"
              />
            </div>

            <div>
              <label className="block text-white font-bold mb-2">Email</label>
              <input
                type="email"
                placeholder="your@email.com"
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500"
              />
            </div>

            <div>
              <label className="block text-white font-bold mb-2">Digital Signature</label>
              <div className="border-2 border-dashed border-gray-700 rounded-lg p-8 text-center">
                <Signature className="w-12 h-12 text-gray-600 mx-auto mb-2" />
                <p className="text-gray-400 mb-2">Draw your signature or upload an image</p>
                <Button variant="outline" className="border-gray-600 text-gray-300">
                  Upload Signature
                </Button>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <input type="checkbox" id="agree" className="mt-1" />
              <label htmlFor="agree" className="text-sm text-gray-300">
                I agree to all terms and conditions outlined in this co-performer agreement
              </label>
            </div>
          </div>

          <div className="flex gap-3">
            <Button
              onClick={() => {
                onSign?.(agreement.id, currentPerformerId);
                setShowSignatureForm(false);
              }}
              className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold"
            >
              Sign & Submit
            </Button>
            <Button
              onClick={() => setShowSignatureForm(false)}
              variant="outline"
              className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-800"
            >
              Cancel
            </Button>
          </div>
        </Card>
      )}

      {/* Reject Form Modal */}
      {showRejectForm && (
        <Card className="bg-gray-900 border-gray-800 p-6 fixed inset-0 m-4 max-w-2xl mx-auto my-auto z-50">
          <h3 className="text-2xl font-bold text-white mb-4">Reject Agreement</h3>

          <div className="space-y-4 mb-6">
            <div>
              <label className="block text-white font-bold mb-2">Reason for Rejection</label>
              <textarea
                placeholder="Explain why you're rejecting this agreement..."
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 h-24"
              />
            </div>

            <p className="text-sm text-gray-400">
              {otherPerformerName} will be notified of your rejection and the reason provided.
            </p>
          </div>

          <div className="flex gap-3">
            <Button
              onClick={() => {
                onReject?.(agreement.id, currentPerformerId, rejectReason);
                setShowRejectForm(false);
              }}
              className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold"
            >
              Reject Agreement
            </Button>
            <Button
              onClick={() => setShowRejectForm(false)}
              variant="outline"
              className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-800"
            >
              Cancel
            </Button>
          </div>
        </Card>
      )}

      {/* Download Option */}
      <div className="flex gap-2">
        <Button variant="outline" className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-800 gap-2">
          <Download className="w-4 h-4" />
          Download PDF
        </Button>
        <Button variant="outline" className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-800 gap-2">
          <Send className="w-4 h-4" />
          Share Agreement
        </Button>
      </div>
    </div>
  );
}
