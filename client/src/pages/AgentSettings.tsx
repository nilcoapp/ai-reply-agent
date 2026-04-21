import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { ArrowLeft, Loader2, Trash2 } from "lucide-react";
import { Link, useRoute, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useState, useEffect } from "react";
import { toast } from "sonner";

export default function AgentSettings() {
  const { user } = useAuth();
  const [match, params] = useRoute("/agents/:id/settings");
  const [, setLocation] = useLocation();
  const agentId = params?.id ? parseInt(params.id) : null;

  const { data: agent, isLoading } = trpc.agents.get.useQuery(
    { id: agentId! },
    { enabled: !!agentId }
  );

  const updateMutation = trpc.agents.update.useMutation();
  const deleteMutation = trpc.agents.delete.useMutation();

  const [formData, setFormData] = useState<any>({
    name: "",
    description: "",
    personality: "friendly",
    tone: "casual",
    language: "ar",
    style: "",
    isActive: 1,
  });

  useEffect(() => {
    if (agent) {
      setFormData({
        name: agent.name || "",
        description: agent.description || "",
        personality: agent.personality || "friendly",
        tone: agent.tone || "casual",
        language: agent.language || "ar",
        style: agent.style || "",
        isActive: agent.isActive || 1,
      });
    }
  }, [agent]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agentId) return;

    try {
      await updateMutation.mutateAsync({
        id: agentId,
        ...formData,
      });
      toast.success("تم تحديث إعدادات الوكيل بنجاح");
    } catch (error) {
      toast.error("خطأ في تحديث الإعدادات");
    }
  };

  const handleDelete = async () => {
    if (!agentId || !confirm("هل أنت متأكد من حذف هذا الوكيل؟")) return;

    try {
      await deleteMutation.mutateAsync({ id: agentId });
      toast.success("تم حذف الوكيل");
      setLocation("/dashboard");
    } catch (error) {
      toast.error("خطأ في حذف الوكيل");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-accent" />
      </div>
    );
  }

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
          <h1 className="text-3xl font-bold">إعدادات الوكيل</h1>
          <p className="text-muted-foreground mt-2">تخصيص شخصية وإعدادات {agent.name}</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="container py-12">
        <div className="max-w-2xl">
          <Card className="p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Name */}
              <div>
                <Label htmlFor="name">اسم الوكيل</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  className="mt-2"
                />
              </div>

              {/* Description */}
              <div>
                <Label htmlFor="description">الوصف</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="mt-2"
                  rows={3}
                />
              </div>

              {/* Personality */}
              <div>
                <Label htmlFor="personality">الشخصية</Label>
                <Select value={formData.personality || "friendly"} onValueChange={(value) => setFormData({ ...formData, personality: value })}>
                  <SelectTrigger id="personality" className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="formal">رسمي</SelectItem>
                    <SelectItem value="friendly">ودود</SelectItem>
                    <SelectItem value="playful">مرح</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Tone */}
              <div>
                <Label htmlFor="tone">النبرة</Label>
                <Select value={formData.tone || "casual"} onValueChange={(value) => setFormData({ ...formData, tone: value })}>
                  <SelectTrigger id="tone" className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="professional">احترافي</SelectItem>
                    <SelectItem value="casual">عادي</SelectItem>
                    <SelectItem value="humorous">فكاهي</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Language */}
              <div>
                <Label htmlFor="language">اللغة</Label>
                <Select value={formData.language || "ar"} onValueChange={(value) => setFormData({ ...formData, language: value })}>
                  <SelectTrigger id="language" className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ar">العربية</SelectItem>
                    <SelectItem value="en">الإنجليزية</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Style */}
              <div>
                <Label htmlFor="style">أسلوب مخصص (اختياري)</Label>
                <Textarea
                  id="style"
                  value={formData.style}
                  onChange={(e) => setFormData({ ...formData, style: e.target.value })}
                  className="mt-2"
                  rows={3}
                  placeholder="أضف تعليمات خاصة لتخصيص أسلوب الوكيل"
                />
              </div>

              {/* Active Status */}
              <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
                <div>
                  <Label htmlFor="active" className="cursor-pointer">الوكيل نشط</Label>
                  <p className="text-sm text-muted-foreground mt-1">تفعيل أو تعطيل الوكيل</p>
                </div>
                <Switch
                  id="active"
                  checked={formData.isActive === 1}
                  onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked ? 1 : 0 })}
                />
              </div>

              {/* Save Button */}
              <div className="flex gap-4 pt-4">
                <Button type="submit" size="lg" disabled={updateMutation.isPending}>
                  {updateMutation.isPending && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                  حفظ التغييرات
                </Button>
              </div>
            </form>

            {/* Delete Section */}
            <div className="mt-12 pt-8 border-t border-border">
              <h3 className="text-lg font-bold text-destructive mb-4">منطقة الخطر</h3>
              <p className="text-muted-foreground mb-4">حذف هذا الوكيل بشكل نهائي</p>
              <Button
                variant="destructive"
                onClick={handleDelete}
                disabled={deleteMutation.isPending}
                className="gap-2"
              >
                {deleteMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
                <Trash2 className="w-4 h-4" />
                حذف الوكيل
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
