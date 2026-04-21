import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ArrowLeft, Loader2, Facebook, Check } from "lucide-react";
import { Link, useRoute } from "wouter";
import { trpc } from "@/lib/trpc";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export default function FacebookOAuth() {
  const { user } = useAuth();
  const [match, params] = useRoute("/agents/:id/facebook/oauth");
  const agentId = params?.id ? parseInt(params.id) : null;

  const { data: agent } = trpc.agents.get.useQuery(
    { id: agentId! },
    { enabled: !!agentId }
  );

  const getAuthUrlQuery = trpc.facebook.getAuthUrl.useQuery(
    { redirectUri: `${window.location.origin}/agents/${agentId}/facebook/oauth/callback` },
    { enabled: !!agentId }
  );

  const handleOAuthCallbackMutation = trpc.facebook.handleOAuthCallback.useMutation();
  const connectPageMutation = trpc.facebook.connectPage.useMutation();

  const [selectedPages, setSelectedPages] = useState<any[]>([]);
  const [isConnecting, setIsConnecting] = useState(false);

  // Handle OAuth callback
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get("code");

    if (code && agentId) {
      handleOAuthCallback(code);
    }
  }, []);

  const handleOAuthCallback = async (code: string) => {
    try {
      const result = await handleOAuthCallbackMutation.mutateAsync({
        code,
        redirectUri: `${window.location.origin}/agents/${agentId}/facebook/oauth/callback`,
      });

      if (result.success && result.pages) {
        setSelectedPages(result.pages);
        toast.success("تم الحصول على قائمة الصفحات بنجاح");
      }
    } catch (error: any) {
      toast.error(error.message || "خطأ في الحصول على الصفحات");
    }
  };

  const handleConnectPage = async (page: any) => {
    if (!agentId) return;

    setIsConnecting(true);
    try {
      await connectPageMutation.mutateAsync({
        agentId,
        pageId: page.id,
        pageName: page.name,
        accessToken: page.accessToken,
      });

      toast.success(`تم ربط صفحة ${page.name} بنجاح`);
      setSelectedPages(selectedPages.filter((p) => p.id !== page.id));
    } catch (error: any) {
      toast.error(error.message || "خطأ في ربط الصفحة");
    } finally {
      setIsConnecting(false);
    }
  };

  if (!agent) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container py-12 text-center">
          <h1 className="text-2xl font-bold mb-4">الوكيل غير موجود</h1>
          <Link href="/dashboard">
            <Button>العودة إلى لوحة التحكم</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b border-border">
        <div className="container py-6">
          <Link href={`/agents/${agentId}/facebook`}>
            <Button variant="ghost" className="gap-2 mb-4">
              <ArrowLeft className="w-4 h-4" />
              العودة
            </Button>
          </Link>
          <h1 className="text-3xl font-bold">ربط فيسبوك - {agent.name}</h1>
          <p className="text-muted-foreground mt-2">ربط صفحات فيسبوك الخاصة بك</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="container py-12">
        {selectedPages.length === 0 && !getAuthUrlQuery.data?.authUrl ? (
          <Card className="p-12 text-center max-w-md mx-auto">
            <Facebook className="w-12 h-12 text-blue-600 mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-4">ابدأ بربط صفحات فيسبوك</h2>
            <p className="text-muted-foreground mb-6">
              انقر على الزر أدناه للربط مع حسابك على فيسبوك واختر الصفحات التي تريد ربطها
            </p>
            {getAuthUrlQuery.data?.authUrl ? (
              <a href={getAuthUrlQuery.data.authUrl}>
                <Button className="w-full gap-2 bg-blue-600 hover:bg-blue-700">
                  <Facebook className="w-4 h-4" />
                  ربط مع فيسبوك
                </Button>
              </a>
            ) : (
              <Button disabled className="w-full">
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                جاري التحضير...
              </Button>
            )}
          </Card>
        ) : (
          <div className="max-w-2xl mx-auto">
            <h2 className="text-2xl font-bold mb-6">اختر الصفحات المراد ربطها</h2>
            <div className="grid gap-4">
              {selectedPages.map((page: any) => (
                <Card key={page.id} className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      {page.picture && (
                        <img
                          src={page.picture}
                          alt={page.name}
                          className="w-12 h-12 rounded-full"
                        />
                      )}
                      <div>
                        <h3 className="text-lg font-bold">{page.name}</h3>
                        <p className="text-sm text-muted-foreground">معرف الصفحة: {page.id}</p>
                      </div>
                    </div>
                    <Button
                      onClick={() => handleConnectPage(page)}
                      disabled={isConnecting}
                      className="gap-2"
                    >
                      {isConnecting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          جاري الربط...
                        </>
                      ) : (
                        <>
                          <Check className="w-4 h-4" />
                          ربط هذه الصفحة
                        </>
                      )}
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
