import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, CheckCircle2, Trash2, Star, ExternalLink, Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

const OAUTH_PROVIDERS = [
  { id: 'google', name: 'Google', icon: '🔍', color: 'bg-blue-500' },
  { id: 'github', name: 'GitHub', icon: '🐙', color: 'bg-gray-800' },
  { id: 'stripe', name: 'Stripe', icon: '💳', color: 'bg-blue-600' },
  { id: 'twitter', name: 'Twitter', icon: '𝕏', color: 'bg-black' },
  { id: 'discord', name: 'Discord', icon: '💬', color: 'bg-indigo-600' },
];

const WALLET_CHAINS = [
  { id: 'ethereum', name: 'Ethereum', icon: 'Ξ' },
  { id: 'polygon', name: 'Polygon', icon: '◈' },
  { id: 'solana', name: 'Solana', icon: '◎' },
  { id: 'arbitrum', name: 'Arbitrum', icon: '⚙' },
  { id: 'optimism', name: 'Optimism', icon: '🔴' },
  { id: 'base', name: 'Base', icon: 'β' },
];

interface ConnectedAccountsProps {
  onAccountsUpdated?: () => void;
}

export function ConnectedAccounts({ onAccountsUpdated }: ConnectedAccountsProps) {
  const [disconnectingId, setDisconnectingId] = useState<number | null>(null);
  const [settingPrimary, setSettingPrimary] = useState<number | null>(null);

  const accountsQuery = trpc.credentials.getConnectedAccounts.useQuery();
  const disconnectOAuthMutation = trpc.credentials.disconnectOAuth.useMutation();
  const disconnectWalletMutation = trpc.credentials.disconnectWallet.useMutation();
  const setPrimaryWalletMutation = trpc.credentials.setPrimaryWallet.useMutation();

  const handleDisconnectOAuth = async (provider: string) => {
    setDisconnectingId(provider.charCodeAt(0));
    try {
      await disconnectOAuthMutation.mutateAsync({ provider });
      toast.success(`Disconnected from ${provider}`);
      accountsQuery.refetch();
      onAccountsUpdated?.();
    } catch (error) {
      toast.error("Failed to disconnect OAuth provider");
    } finally {
      setDisconnectingId(null);
    }
  };

  const handleDisconnectWallet = async (walletId: number) => {
    setDisconnectingId(walletId);
    try {
      await disconnectWalletMutation.mutateAsync({ walletId });
      toast.success("Wallet disconnected");
      accountsQuery.refetch();
      onAccountsUpdated?.();
    } catch (error) {
      toast.error("Failed to disconnect wallet");
    } finally {
      setDisconnectingId(null);
    }
  };

  const handleSetPrimaryWallet = async (walletId: number) => {
    setSettingPrimary(walletId);
    try {
      await setPrimaryWalletMutation.mutateAsync({ walletId });
      toast.success("Primary wallet updated");
      accountsQuery.refetch();
      onAccountsUpdated?.();
    } catch (error) {
      toast.error("Failed to set primary wallet");
    } finally {
      setSettingPrimary(null);
    }
  };

  if (accountsQuery.isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const accounts = accountsQuery.data;

  return (
    <div className="space-y-6">
      {/* OAuth Providers Section */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Connected OAuth Providers</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {OAUTH_PROVIDERS.map((provider) => {
            const isConnected = accounts?.oauth.some(o => o.provider === provider.id);
            const oauthAccount = accounts?.oauth.find(o => o.provider === provider.id);

            return (
              <Card key={provider.id} className={isConnected ? "border-green-500/50" : ""}>
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`${provider.color} text-white w-10 h-10 rounded-lg flex items-center justify-center text-lg font-bold`}>
                        {provider.icon}
                      </div>
                      <div>
                        <p className="font-medium">{provider.name}</p>
                        {isConnected && oauthAccount ? (
                          <div className="flex items-center gap-2 mt-1">
                            {oauthAccount.isExpired ? (
                              <>
                                <AlertCircle className="w-4 h-4 text-yellow-500" />
                                <span className="text-xs text-yellow-600">Token expired</span>
                              </>
                            ) : (
                              <>
                                <CheckCircle2 className="w-4 h-4 text-green-500" />
                                <span className="text-xs text-green-600">Connected</span>
                              </>
                            )}
                          </div>
                        ) : (
                          <p className="text-xs text-muted-foreground">Not connected</p>
                        )}
                      </div>
                    </div>

                    {isConnected ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDisconnectOAuth(provider.id)}
                        disabled={disconnectingId === provider.id.charCodeAt(0)}
                        className="text-red-500 hover:text-red-600 hover:bg-red-50"
                      >
                        {disconnectingId === provider.id.charCodeAt(0) ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Trash2 className="w-4 h-4" />
                        )}
                      </Button>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        className="gap-2"
                      >
                        <ExternalLink className="w-4 h-4" />
                        Connect
                      </Button>
                    )}
                  </div>

                  {isConnected && oauthAccount && (
                    <div className="mt-3 pt-3 border-t text-xs text-muted-foreground space-y-1">
                      <p>Connected: {new Date(oauthAccount.connectedAt).toLocaleDateString()}</p>
                      {oauthAccount.scopes.length > 0 && (
                        <p>Scopes: {oauthAccount.scopes.join(", ")}</p>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Wallets Section */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Connected Wallets</h3>
        {accounts?.wallets && accounts.wallets.length > 0 ? (
          <div className="space-y-3">
            {accounts.wallets.map((wallet) => {
              const chainInfo = WALLET_CHAINS.find(c => c.id === wallet.chain);
              return (
                <Card key={wallet.id} className={wallet.isPrimary ? "border-blue-500/50 bg-blue-50/30" : ""}>
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="font-medium">{wallet.displayName}</span>
                          {wallet.isPrimary && (
                            <Badge variant="secondary" className="gap-1">
                              <Star className="w-3 h-3 fill-current" />
                              Primary
                            </Badge>
                          )}
                          {wallet.isVerified && (
                            <Badge variant="outline" className="gap-1">
                              <CheckCircle2 className="w-3 h-3 text-green-500" />
                              Verified
                            </Badge>
                          )}
                        </div>

                        <p className="text-sm text-muted-foreground font-mono break-all">
                          {wallet.address}
                        </p>

                        <div className="mt-2 flex items-center gap-4 text-xs text-muted-foreground">
                          <span>{chainInfo?.name || wallet.chain}</span>
                          <span>{wallet.walletType}</span>
                          <span>Balance: {wallet.balance}</span>
                        </div>
                      </div>

                      <div className="flex gap-2 ml-4">
                        {!wallet.isPrimary && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleSetPrimaryWallet(wallet.id)}
                            disabled={settingPrimary === wallet.id}
                            title="Set as primary wallet"
                          >
                            {settingPrimary === wallet.id ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Star className="w-4 h-4" />
                            )}
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDisconnectWallet(wallet.id)}
                          disabled={disconnectingId === wallet.id}
                          className="text-red-500 hover:text-red-600 hover:bg-red-50"
                        >
                          {disconnectingId === wallet.id ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Trash2 className="w-4 h-4" />
                          )}
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <Card>
            <CardContent className="pt-6">
              <p className="text-center text-muted-foreground">No wallets connected</p>
              <Button variant="outline" className="w-full mt-4 gap-2">
                <ExternalLink className="w-4 h-4" />
                Connect Wallet
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Connection Status Summary */}
      <Card className="bg-blue-50/50 border-blue-200">
        <CardHeader>
          <CardTitle className="text-base">Connection Status</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">OAuth Providers Connected:</span>
            <span className="font-medium">{accounts?.oauth.length || 0} / {OAUTH_PROVIDERS.length}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Wallets Connected:</span>
            <span className="font-medium">{accounts?.wallets.length || 0}</span>
          </div>
          {accounts?.oauth.some(o => o.isExpired) && (
            <div className="flex items-center gap-2 text-yellow-700 mt-3 pt-3 border-t border-yellow-200">
              <AlertCircle className="w-4 h-4" />
              <span>Some OAuth tokens have expired. Please reconnect.</span>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
