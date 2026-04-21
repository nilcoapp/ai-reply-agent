import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Search, MessageSquare } from "lucide-react";
import { Link, useRoute } from "wouter";
import { trpc } from "@/lib/trpc";
import { useState, useMemo } from "react";

export default function ConversationHistory() {
  const { user } = useAuth();
  const [match, params] = useRoute("/agents/:id/history");
  const agentId = params?.id ? parseInt(params.id) : null;

  const { data: agent } = trpc.agents.get.useQuery(
    { id: agentId! },
    { enabled: !!agentId }
  );

  const { data: conversations } = trpc.conversations.getByAgent.useQuery(
    { agentId: agentId! },
    { enabled: !!agentId }
  );

  const [searchQuery, setSearchQuery] = useState("");

  const filteredConversations = useMemo(() => {
    if (!conversations) return [];
    return conversations.filter((conv: any) =>
      conv.title?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [conversations, searchQuery]);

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
          <h1 className="text-3xl font-bold">سجل المحادثات - {agent.name}</h1>
          <p className="text-muted-foreground mt-2">عرض جميع المحادثات السابقة مع الوكيل</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="container py-12">
        {/* Search */}
        <div className="mb-8">
          <div className="relative">
            <Search className="absolute left-3 top-3 w-5 h-5 text-muted-foreground" />
            <Input
              placeholder="ابحث في المحادثات..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Conversations List */}
        <div className="space-y-4">
          {filteredConversations.length > 0 ? (
            filteredConversations.map((conv: any) => (
              <Link key={conv.id} href={`/agents/${agentId}?conversation=${conv.id}`}>
                <Card className="p-6 hover:shadow-md transition-shadow cursor-pointer">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <MessageSquare className="w-4 h-4 text-accent" />
                        <h3 className="text-lg font-bold">{conv.title}</h3>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {new Date(conv.createdAt).toLocaleDateString("ar", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">محادثة</p>
                    </div>
                  </div>
                </Card>
              </Link>
            ))
          ) : (
            <Card className="p-12 text-center">
              <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
              <h3 className="text-xl font-bold mb-2">لا توجد محادثات</h3>
              <p className="text-muted-foreground">
                {searchQuery ? "لم يتم العثور على محادثات تطابق البحث" : "لم تكن هناك محادثات مع هذا الوكيل بعد"}
              </p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
