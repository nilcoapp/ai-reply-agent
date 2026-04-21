import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Send, Loader2, Settings, MessageSquare } from "lucide-react";
import { Link, useRoute } from "wouter";
import { trpc } from "@/lib/trpc";
import { useState, useRef, useEffect } from "react";
import { toast } from "sonner";

export default function AgentDetail() {
  const { user } = useAuth();
  const [match, params] = useRoute("/agents/:id");
  const agentId = params?.id ? parseInt(params.id) : null;

  const { data: agent, isLoading: agentLoading } = trpc.agents.get.useQuery(
    { id: agentId! },
    { enabled: !!agentId }
  );

  const { data: conversations, isLoading: conversationsLoading } = trpc.conversations.getByAgent.useQuery(
    { agentId: agentId! },
    { enabled: !!agentId }
  );

  const [selectedConversation, setSelectedConversation] = useState<number | null>(null);
  const { data: messages } = trpc.messages.getByConversation.useQuery(
    { conversationId: selectedConversation! },
    { enabled: !!selectedConversation }
  );

  const createConversationMutation = trpc.conversations.create.useMutation();
  const sendMessageMutation = trpc.messages.send.useMutation();

  const [messageInput, setMessageInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleCreateConversation = async () => {
    if (!agentId) return;
    try {
      const result = await createConversationMutation.mutateAsync({
        agentId,
        title: `محادثة جديدة - ${new Date().toLocaleDateString("ar")}`,
      });
      setSelectedConversation((result as any).insertId || 0);
      toast.success("تم إنشاء محادثة جديدة");
    } catch (error) {
      toast.error("خطأ في إنشاء المحادثة");
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageInput.trim() || !selectedConversation) return;

    try {
      await sendMessageMutation.mutateAsync({
        conversationId: selectedConversation,
        content: messageInput,
      });
      setMessageInput("");
      toast.success("تم إرسال الرسالة");
    } catch (error) {
      toast.error("خطأ في إرسال الرسالة");
    }
  };

  if (agentLoading) {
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
          <Link href="/dashboard">
            <Button variant="ghost" className="gap-2 mb-4">
              <ArrowLeft className="w-4 h-4" />
              العودة
            </Button>
          </Link>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">{agent.name}</h1>
              <p className="text-muted-foreground mt-2">{agent.description}</p>
            </div>
            <div className="flex gap-2 flex-wrap">
              <Link href={`/agents/${agent.id}/history`}>
                <Button variant="outline" className="gap-2">
                  سجل المحادثات
                </Button>
              </Link>
              <Link href={`/agents/${agent.id}/knowledge`}>
                <Button variant="outline" className="gap-2">
                  قاعدة المعرفة
                </Button>
              </Link>
              <Link href={`/agents/${agent.id}/facebook`}>
                <Button variant="outline" className="gap-2">
                  فيسبوك
                </Button>
              </Link>
              <Link href={`/agents/${agent.id}/settings`}>
                <Button variant="outline" className="gap-2">
                  <Settings className="w-4 h-4" />
                  الإعدادات
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container py-12">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Conversations List */}
          <div className="lg:col-span-1">
            <Card className="p-6">
              <h2 className="text-lg font-bold mb-4">المحادثات</h2>
              <Button onClick={handleCreateConversation} className="w-full mb-4" disabled={createConversationMutation.isPending}>
                <MessageSquare className="w-4 h-4 mr-2" />
                محادثة جديدة
              </Button>

              <div className="space-y-2 max-h-96 overflow-y-auto">
                {conversations?.map((conv: any) => (
                  <button
                    key={conv.id}
                    onClick={() => setSelectedConversation(conv.id)}
                    className={`w-full text-right p-3 rounded-lg border transition-colors ${
                      selectedConversation === conv.id
                        ? "bg-accent text-accent-foreground border-accent"
                        : "border-border hover:bg-muted"
                    }`}
                  >
                    <p className="font-medium text-sm">{conv.title}</p>
                    <p className="text-xs opacity-70">{new Date(conv.createdAt).toLocaleDateString("ar")}</p>
                  </button>
                ))}
              </div>
            </Card>
          </div>

          {/* Chat Interface */}
          <div className="lg:col-span-2">
            <Card className="p-6 flex flex-col h-96">
              {selectedConversation ? (
                <>
                  {/* Messages */}
                  <div className="flex-1 overflow-y-auto mb-4 space-y-4">
                    {messages?.map((msg: any) => (
                      <div
                        key={msg.id}
                        className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                      >
                        <div
                          className={`max-w-xs px-4 py-2 rounded-lg ${
                            msg.role === "user"
                              ? "bg-accent text-accent-foreground"
                              : "bg-muted text-foreground"
                          }`}
                        >
                          <p className="text-sm">{msg.content}</p>
                          <p className="text-xs opacity-70 mt-1">
                            {new Date(msg.createdAt).toLocaleTimeString("ar")}
                          </p>
                        </div>
                      </div>
                    ))}
                    <div ref={messagesEndRef} />
                  </div>

                  {/* Input */}
                  <form onSubmit={handleSendMessage} className="flex gap-2">
                    <Input
                      placeholder="اكتب رسالة..."
                      value={messageInput}
                      onChange={(e) => setMessageInput(e.target.value)}
                      disabled={sendMessageMutation.isPending}
                    />
                    <Button
                      type="submit"
                      size="icon"
                      disabled={!messageInput.trim() || sendMessageMutation.isPending}
                    >
                      {sendMessageMutation.isPending ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Send className="w-4 h-4" />
                      )}
                    </Button>
                  </form>
                </>
              ) : (
                <div className="flex items-center justify-center h-full text-center">
                  <div>
                    <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                    <p className="text-muted-foreground">اختر أو أنشئ محادثة لبدء الاختبار</p>
                  </div>
                </div>
              )}
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
