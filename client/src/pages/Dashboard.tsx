import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Plus, MessageSquare, Users, TrendingUp, Settings } from "lucide-react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { Loader2 } from "lucide-react";

export default function Dashboard() {
  const { user } = useAuth();
  const { data: agents, isLoading } = trpc.agents.list.useQuery();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-accent" />
      </div>
    );
  }

  const totalAgents = agents?.length || 0;
  const activeAgents = agents?.filter((a: any) => a.isActive).length || 0;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b border-border">
        <div className="container py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">مرحباً، {user?.name || "المستخدم"}</h1>
              <p className="text-muted-foreground">إدارة وكلائك الذكيين وتتبع أدائهم</p>
            </div>
            <Link href="/agents/create">
              <Button size="lg" className="gap-2">
                <Plus className="w-4 h-4" />
                إنشاء وكيل جديد
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container py-12">
        {/* Stats Grid */}
        <div className="grid md:grid-cols-4 gap-6 mb-12">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm mb-2">إجمالي الوكلاء</p>
                <p className="text-3xl font-bold">{totalAgents}</p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center">
                <MessageSquare className="w-6 h-6 text-accent" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm mb-2">الوكلاء النشطة</p>
                <p className="text-3xl font-bold">{activeAgents}</p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-secondary/20 flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-secondary" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm mb-2">المحادثات اليومية</p>
                <p className="text-3xl font-bold">0</p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center">
                <Users className="w-6 h-6 text-accent" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm mb-2">معدل الاستجابة</p>
                <p className="text-3xl font-bold">100%</p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-secondary/20 flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-secondary" />
              </div>
            </div>
          </Card>
        </div>

        {/* Agents List */}
        <div>
          <h2 className="text-2xl font-bold mb-6">الوكلاء الخاصة بك</h2>
          
          {totalAgents === 0 ? (
            <Card className="p-12 text-center">
              <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
              <h3 className="text-xl font-bold mb-2">لا توجد وكلاء حالياً</h3>
              <p className="text-muted-foreground mb-6">
                ابدأ بإنشاء وكيل ذكي جديد لبدء الرد التلقائي على الرسائل والتعليقات
              </p>
              <Link href="/agents/create">
                <Button className="gap-2">
                  <Plus className="w-4 h-4" />
                  إنشاء وكيل جديد
                </Button>
              </Link>
            </Card>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {agents?.map((agent: any) => (
                <Link key={agent.id} href={`/agents/${agent.id}`}>
                  <Card className="p-6 hover:shadow-md transition-shadow cursor-pointer h-full">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h3 className="text-lg font-bold mb-1">{agent.name}</h3>
                        <p className="text-sm text-muted-foreground">{agent.description}</p>
                      </div>
                      <div className={`w-3 h-3 rounded-full ${agent.isActive ? "bg-green-500" : "bg-gray-300"}`}></div>
                    </div>
                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                      <span className="capitalize">{agent.personality}</span>
                      <span>{agent.language === "ar" ? "العربية" : "English"}</span>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
