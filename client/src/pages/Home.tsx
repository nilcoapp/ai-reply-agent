import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";
import { ArrowRight, MessageSquare, Settings, BarChart3, Zap, Shield } from "lucide-react";
import { Link } from "wouter";

export default function Home() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-card border-b border-border">
        <div className="container flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center">
              <MessageSquare className="w-5 h-5 text-accent-foreground" />
            </div>
            <span className="font-bold text-lg">وكيل الرد الذكي</span>
          </div>
          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <Link href="/dashboard">
                <Button variant="default">لوحة التحكم</Button>
              </Link>
            ) : (
              <a href={getLoginUrl()}>
                <Button variant="default">دخول</Button>
              </a>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="py-20 md:py-32 bg-background relative overflow-hidden">
        {/* Decorative shapes */}
        <div className="absolute top-10 right-10 w-32 h-32 rounded-full bg-accent opacity-10"></div>
        <div className="absolute bottom-20 left-10 w-40 h-40 rounded-full bg-secondary opacity-10"></div>
        
        <div className="container relative z-10">
          <div className="max-w-3xl">
            <h1 className="text-5xl md:text-6xl font-black mb-6 leading-tight">
              وكيل ذكي يرد على عملائك <span className="text-accent">تلقائياً</span>
            </h1>
            <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
              منصة متقدمة لإدارة وكلاء الذكاء الاصطناعي الذين يردون على الرسائل والتعليقات بأسلوب بشري طبيعي. وفّر الوقت وزد التفاعل مع عملائك.
            </p>
            <div className="flex gap-4">
              {isAuthenticated ? (
                <Link href="/dashboard">
                  <Button size="lg" className="gap-2">
                    ابدأ الآن <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              ) : (
                <a href={getLoginUrl()}>
                  <Button size="lg" className="gap-2">
                    جرّب مجاناً <ArrowRight className="w-4 h-4" />
                  </Button>
                </a>
              )}
              <Button size="lg" variant="outline">
                اعرف المزيد
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 md:py-32 bg-card">
        <div className="container">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">المميزات الرئيسية</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              كل ما تحتاجه لإدارة وكلاء ذكيين احترافيين
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="card-minimal p-8">
              <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center mb-4">
                <MessageSquare className="w-6 h-6 text-accent" />
              </div>
              <h3 className="text-xl font-bold mb-3">محادثات ذكية</h3>
              <p className="text-muted-foreground">
                وكلاء يفهمون السياق ويردون بأسلوب طبيعي وبشري على جميع الرسائل والتعليقات.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="card-minimal p-8">
              <div className="w-12 h-12 rounded-lg bg-secondary/20 flex items-center justify-center mb-4">
                <Settings className="w-6 h-6 text-secondary" />
              </div>
              <h3 className="text-xl font-bold mb-3">تخصيص كامل</h3>
              <p className="text-muted-foreground">
                حدّد شخصية الوكيل والنبرة واللغة والأسلوب ليعكس هويتك وعلامتك التجارية.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="card-minimal p-8">
              <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center mb-4">
                <BarChart3 className="w-6 h-6 text-accent" />
              </div>
              <h3 className="text-xl font-bold mb-3">إحصائيات شاملة</h3>
              <p className="text-muted-foreground">
                تابع أداء وكلائك من خلال لوحة تحكم توضح إحصائيات الردود والمحادثات النشطة.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="card-minimal p-8">
              <div className="w-12 h-12 rounded-lg bg-secondary/20 flex items-center justify-center mb-4">
                <Zap className="w-6 h-6 text-secondary" />
              </div>
              <h3 className="text-xl font-bold mb-3">قاعدة معرفة</h3>
              <p className="text-muted-foreground">
                أضف معلومات عن منتجاتك وخدماتك لتدريب الوكيل على الإجابة بدقة وكفاءة.
              </p>
            </div>

            {/* Feature 5 */}
            <div className="card-minimal p-8">
              <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center mb-4">
                <Shield className="w-6 h-6 text-accent" />
              </div>
              <h3 className="text-xl font-bold mb-3">آمن وموثوق</h3>
              <p className="text-muted-foreground">
                بيانات محمية وعمليات آمنة مع التحكم الكامل في الموافقة على الردود.
              </p>
            </div>

            {/* Feature 6 */}
            <div className="card-minimal p-8">
              <div className="w-12 h-12 rounded-lg bg-secondary/20 flex items-center justify-center mb-4">
                <Zap className="w-6 h-6 text-secondary" />
              </div>
              <h3 className="text-xl font-bold mb-3">سهل الاستخدام</h3>
              <p className="text-muted-foreground">
                واجهة بديهية وسهلة لا تتطلب خبرة تقنية. ابدأ في دقائق معدودة.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 md:py-32 bg-background">
        <div className="container text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">جاهز لتحسين تفاعلك مع العملاء؟</h2>
          <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
            انضم إلى مئات الشركات التي تستخدم وكلاء الرد الذكي لتحسين خدمة العملاء وزيادة المبيعات.
          </p>
          {isAuthenticated ? (
            <Link href="/dashboard">
              <Button size="lg" className="gap-2">
                ابدأ الآن <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          ) : (
            <a href={getLoginUrl()}>
              <Button size="lg" className="gap-2">
                جرّب مجاناً <ArrowRight className="w-4 h-4" />
              </Button>
            </a>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-card border-t border-border py-12">
        <div className="container text-center text-muted-foreground">
          <p>&copy; 2024 وكيل الرد الذكي. جميع الحقوق محفوظة.</p>
        </div>
      </footer>
    </div>
  );
}
