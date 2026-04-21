import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ArrowLeft, Plus, Trash2, Loader2, Facebook } from "lucide-react";
import { Link, useRoute } from "wouter";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { toast } from "sonner";

export default function FacebookPages() {
  const { user } = useAuth();
  const [match, params] = useRoute("/agents/:id/facebook");
  const agentId = params?.id ? parseInt(params.id) : null;

  const { data: agent } = trpc.agents.get.useQuery(
    { id: agentId! },
    { enabled: !!agentId }
  );

  const { data: pages, refetch } = trpc.facebook.getPages.useQuery(
    { agentId: agentId! },
    { enabled: !!agentId }
  );

  const connectMutation = trpc.facebook.connectPage.useMutation();
  const disconnectMutation = trpc.facebook.disconnectPage.useMutation();

  const [formData, setFormData] = useState({
    pageId: "",
    pageName: "",
    accessToken: "",
  });
  const [isOpen, setIsOpen] = useState(false);

  const handleConnect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agentId) return;

    try {
      await connectMutation.mutateAsync({
        agentId,
        ...formData,
      });
      toast.success("تم ربط صفحة فيسبوك بنجاح");
      setFormData({ pageId: "", pageName: "", accessToken: "" });
      setIsOpen(false);
      refetch();
    } catch (error: any) {
      toast.error(error.message || "خطأ في ربط الصفحة");
    }
  };

  const handleDisconnect = async (pageId: number) => {
    if (!confirm("هل تريد فصل هذه الصفحة؟")) return;

    try {
      await disconnectMutation.mutateAsync({ pageId });
      toast.success("تم فصل الصفحة");
      refetch();
    } catch (error) {
      toast.error("خطأ في فصل الصفحة");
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
          <Link href={`/agents/${agentId}`}>
            <Button variant="ghost" className="gap-2 mb-4">
              <ArrowLeft className="w-4 h-4" />
              العودة
            </Button>
          </Link>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">صفحات فيسبوك - {agent.name}</h1>
              <p className="text-muted-foreground mt-2">إدارة صفحات فيسبوك المربوطة بالوكيل</p>
            </div>
            <div className="flex gap-2">
              <Link href={`/agents/${agentId}/facebook/oauth`}>
                <Button className="gap-2 bg-blue-600 hover:bg-blue-700">
                  <Facebook className="w-4 h-4" />
                  ربط مع فيسبوك
                </Button>
              </Link>
              <Dialog open={isOpen} onOpenChange={setIsOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="gap-2">
                    <Plus className="w-4 h-4" />
                    إضافة يدوياً
                  </Button>
                </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>ربط صفحة فيسبوك</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleConnect} className="space-y-4">
                  <div>
                    <Label htmlFor="pageId">معرف الصفحة</Label>
                    <Input
                      id="pageId"
                      placeholder="معرف صفحة فيسبوك"
                      value={formData.pageId}
                      onChange={(e) => setFormData({ ...formData, pageId: e.target.value })}
                      required
                      className="mt-2"
                    />
                  </div>

                  <div>
                    <Label htmlFor="pageName">اسم الصفحة</Label>
                    <Input
                      id="pageName"
                      placeholder="اسم الصفحة"
                      value={formData.pageName}
                      onChange={(e) => setFormData({ ...formData, pageName: e.target.value })}
                      required
                      className="mt-2"
                    />
                  </div>

                  <div>
                    <Label htmlFor="accessToken">رمز الوصول</Label>
                    <Input
                      id="accessToken"
                      type="password"
                      placeholder="رمز الوصول من فيسبوك"
                      value={formData.accessToken}
                      onChange={(e) => setFormData({ ...formData, accessToken: e.target.value })}
                      required
                      className="mt-2"
                    />
                  </div>

                  <Button type="submit" className="w-full" disabled={connectMutation.isPending}>
                    {connectMutation.isPending && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                    ربط الصفحة
                  </Button>
                </form>
              </DialogContent>
              </Dialog>
            </div>
            </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container py-12">
        <div className="grid gap-4">
          {pages && pages.length > 0 ? (
            pages.map((page: any) => (
              <Card key={page.id} className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <Facebook className="w-8 h-8 text-blue-600" />
                    <div>
                      <h3 className="text-lg font-bold">{page.pageName}</h3>
                      <p className="text-sm text-muted-foreground">معرف الصفحة: {page.pageId}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        تاريخ الربط: {new Date(page.createdAt).toLocaleDateString("ar")}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDisconnect(page.id)}
                    disabled={disconnectMutation.isPending}
                    className="p-2 text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
                  >
                    {disconnectMutation.isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Trash2 className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </Card>
            ))
          ) : (
            <Card className="p-12 text-center">
              <Facebook className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
              <h3 className="text-xl font-bold mb-2">لا توجد صفحات مربوطة</h3>
              <p className="text-muted-foreground">
                ابدأ بربط صفحة فيسبوك لتفعيل الرد التلقائي على التعليقات والرسائل
              </p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
