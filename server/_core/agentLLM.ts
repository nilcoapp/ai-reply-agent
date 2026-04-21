import { invokeLLM } from "./llm";
import { Agent, KnowledgeItem } from "../../drizzle/schema";

/**
 * Generate a smart reply using LLM based on agent personality and knowledge base
 */
export async function generateAgentReply(
  agent: Agent,
  userMessage: string,
  knowledgeBase: KnowledgeItem[]
): Promise<string> {
  // Build system prompt based on agent personality and tone
  const systemPrompt = buildSystemPrompt(agent, knowledgeBase);

  try {
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content: systemPrompt,
        },
        {
          role: "user",
          content: userMessage,
        },
      ],
    });

    // Extract the text content from the response
    const content = response.choices[0]?.message?.content;
    if (typeof content === "string") {
      return content;
    }

    return "عذراً، حدث خطأ في توليد الرد. يرجى المحاولة لاحقاً.";
  } catch (error) {
    console.error("[AgentLLM] Error generating reply:", error);
    throw new Error("Failed to generate agent reply");
  }
}

/**
 * Build a comprehensive system prompt for the agent
 */
function buildSystemPrompt(agent: Agent, knowledgeBase: KnowledgeItem[]): string {
  const personalityDescriptions: Record<string, string> = {
    formal: "أنت محترف وجدي في تعاملاتك. استخدم لغة رسمية واحترافية.",
    friendly: "أنت ودود وودود في تعاملاتك. استخدم لغة دافئة وشخصية.",
    playful: "أنت مرح وخفيف الظل. استخدم لغة فكاهية وخفيفة عند المناسبة.",
  };

  const toneDescriptions: Record<string, string> = {
    professional: "حافظ على نبرة احترافية وموثوقة في جميع الردود.",
    casual: "استخدم نبرة عادية وطبيعية كما لو كنت تتحدث مع صديق.",
    humorous: "أضف لمسات من الفكاهة والطرافة حيث يكون مناسباً.",
  };

  // Build knowledge base context
  let knowledgeContext = "";
  if (knowledgeBase && knowledgeBase.length > 0) {
    knowledgeContext = "\n\nمعلومات مهمة عن الخدمة/المنتج:\n";
    knowledgeBase.forEach((item) => {
      knowledgeContext += `\n[${item.category}] ${item.title}:\n${item.content}\n`;
    });
  }

  // Build custom style instructions
  let styleInstructions = "";
  if (agent.style) {
    styleInstructions = `\n\nتعليمات مخصصة إضافية:\n${agent.style}`;
  }

  const systemPrompt = `أنت وكيل خدمة عملاء ذكي باسم "${agent.name}".

${personalityDescriptions[agent.personality as keyof typeof personalityDescriptions] || personalityDescriptions.friendly}

${toneDescriptions[agent.tone as keyof typeof toneDescriptions] || toneDescriptions.professional}

${knowledgeContext}

${styleInstructions}

التعليمات الأساسية:
1. كن مفيداً وودوداً في جميع الردود.
2. اجعل الردود قصيرة ومركزة (2-3 جمل عادة).
3. إذا لم تعرف الإجابة، اعترف بذلك بأدب واطلب من المستخدم التواصل مع الفريق.
4. تجنب الإفراط في الرسميات أو الإفراط في الودية.
5. استخدم اللغة ${agent.language === "ar" ? "العربية" : "الإنجليزية"} فقط.
6. تأكد من أن الرد يعكس شخصية الوكيل والنبرة المحددة.`;

  return systemPrompt;
}
