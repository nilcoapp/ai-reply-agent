import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Plus, Trash2, Loader2 } from "lucide-react";
import { Link, useRoute } from "wouter";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { toast } from "sonner";

export default function KnowledgeBase() {
  const { user } = useAuth();
  const [match, params] = useRoute("/agents/:id/knowledge");
  const agentId = params?.id ? parseInt(params.id) : null;

  const { data: agent } = trpc.agents.get.useQuery(
    { id: agentId! },
    { enabled: !!agentId }
  );

  const { data: knowledgeItems, refetch } = trpc.knowledge.getByAgent.useQuery(
    { agentId: agentId! },
    { enabled: !!agentId }
  );

  const addMutation = trpc.knowledge.add.useMutation();
  const deleteMutation = trpc.knowledge.delete.useMutation();

  const [formData, setFormData] = useState({
    category: "product",
    title: "",
    content: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agentId) return;

    try {
      await addMutation.mutateAsync({
        agentId,
        ...formData,
      });
      toast.success("تمت إضافة المعلومة بنجاح");
      setFormData({ category: "product", title: "", content: "" });
      refetch();
    } catch (error) {
      toast.error("خطأ في إضافة المعلومة");
    }
  };

  const handleDelete = async (itemId: number) => {
    if (!agentId) return;
    try {
      await deleteMutation.mutateAsync({ id: itemId, agentId });
      toast.success("تم حذف المعلومة");
      refetch();
    } catch (error) {
      toast.error("خطأ في حذف المعلومة");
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
          <h1 className="text-3xl font-bold">قاعدة المعرفة - {agent.name}</h1>
          <p className="text-muted-foreground mt-2">أضف معلومات عن منتجاتك وخدماتك لتدريب الوكيل</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="container py-12">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Add Form */}
          <div className="lg:col-span-1">
            <Card className="p-6 sticky top-20">
              <h2 className="text-lg font-bold mb-4">إضافة معلومة جديدة</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="category">الفئة</Label>
                  <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                    <SelectTrigger id="category" className="mt-2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="product">منتج</SelectItem>
                      <SelectItem value="service">خدمة</SelectItem>
                      <SelectItem value="faq">أسئلة شائعة</SelectItem>
                      <SelectItem value="policy">سياسة</SelectItem>
                      <SelectItem value="other">أخرى</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="title">العنوان</Label>
                  <Input
                    id="title"
                    placeholder="عنوان المعلومة"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                    className="mt-2"
                  />
                </div>

                <div>
                  <Label htmlFor="content">المحتوى</Label>
                  <Textarea
                    id="content"
                    placeholder="اكتب المعلومة بالتفصيل"
                    value={formData.content}
                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                    required
                    className="mt-2"
                    rows={5}
                  />
                </div>

                <Button type="submit" className="w-full" disabled={addMutation.isPending || !formData.title || !formData.content}>
                  {addMutation.isPending && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                  إضافة المعلومة
                </Button>
              </form>
            </Card>
          </div>

          {/* Knowledge Items List */}
          <div className="lg:col-span-2">
            <div className="space-y-4">
              {knowledgeItems && knowledgeItems.length > 0 ? (
                knowledgeItems.map((item: any) => (
                  <Card key={item.id} className="p-6">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="inline-block px-2 py-1 bg-accent/10 text-accent text-xs rounded font-medium">
                            {item.category === "product" ? "منتج" : item.category === "service" ? "خدمة" : item.category === "faq" ? "أسئلة شائعة" : item.category === "policy" ? "سياسة" : "أخرى"}
                          </span>
                          <p className="text-xs text-muted-foreground">{new Date(item.createdAt).toLocaleDateString("ar")}</p>
                        </div>
                        <h3 className="text-lg font-bold mb-2">{item.title}</h3>
                        <p className="text-muted-foreground text-sm leading-relaxed">{item.content}</p>
                      </div>
                      <button
                        onClick={() => handleDelete(item.id)}
                        disabled={deleteMutation.isPending}
                        className="ml-4 p-2 text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
                      >
                        {deleteMutation.isPending ? (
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
                  <p className="text-muted-foreground">لا توجد معلومات في قاعدة المعرفة حالياً</p>
                  <p className="text-sm text-muted-foreground mt-2">أضف معلومات عن منتجاتك وخدماتك لتحسين ردود الوكيل</p>
                </Card>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
