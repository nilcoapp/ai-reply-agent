import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Loader2 } from "lucide-react";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { toast } from "sonner";

export default function CreateAgent() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const createMutation = trpc.agents.create.useMutation();

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    personality: "friendly",
    tone: "casual",
    language: "ar",
    style: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      await createMutation.mutateAsync(formData as any);
      toast.success("تم إنشاء الوكيل بنجاح");
      setLocation("/dashboard");
    } catch (error) {
      toast.error("حدث خطأ أثناء إنشاء الوكيل");
      console.error(error);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b border-border">
        <div className="container py-6">
          <Link href="/dashboard">
            <Button variant="ghost" className="gap-2 mb-4">
              <ArrowLeft className="w-4 h-4" />
              العودة
            </Button>
          </Link>
          <h1 className="text-3xl font-bold">إنشاء وكيل جديد</h1>
          <p className="text-muted-foreground mt-2">قم بإعداد وكيل ذكي جديد للرد على الرسائل والتعليقات</p>
        </div>
      </div>

      {/* Form */}
      <div className="container py-12">
        <div className="max-w-2xl">
          <Card className="p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Name */}
              <div>
                <Label htmlFor="name">اسم الوكيل</Label>
                <Input
                  id="name"
                  placeholder="مثال: وكيل خدمة العملاء"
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
                  placeholder="وصف مختصر عن دور الوكيل"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="mt-2"
                  rows={3}
                />
              </div>

              {/* Personality */}
              <div>
                <Label htmlFor="personality">الشخصية</Label>
                <Select value={formData.personality} onValueChange={(value) => setFormData({ ...formData, personality: value as any })}>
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
                <Select value={formData.tone} onValueChange={(value) => setFormData({ ...formData, tone: value as any })}>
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
                <Select value={formData.language} onValueChange={(value) => setFormData({ ...formData, language: value as any })}>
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
                  placeholder="أضف تعليمات خاصة لتخصيص أسلوب الوكيل"
                  value={formData.style}
                  onChange={(e) => setFormData({ ...formData, style: e.target.value })}
                  className="mt-2"
                  rows={3}
                />
              </div>

              {/* Submit Button */}
              <div className="flex gap-4 pt-6">
                <Button type="submit" size="lg" disabled={createMutation.isPending || !formData.name}>
                  {createMutation.isPending && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                  إنشاء الوكيل
                </Button>
                <Link href="/dashboard">
                  <Button variant="outline" size="lg">
                    إلغاء
                  </Button>
                </Link>
              </div>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}
