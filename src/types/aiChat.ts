export interface AiSource {
  documentId?: number;
  documentName: string;
  pageNumber?: number;
  sheetName?: string;
  chunkId?: number;
  relevance?: number;
}

export interface AiMessage {
  id: number;
  conversationId: number;
  role: "user" | "assistant" | "system";
  content: string;
  createdAt: string;
  status?: string | number;
  sources?: AiSource[];
}

export interface AiConversation {
  id: number;
  title: string;
  createdAt: string;
  lastMessageAt?: string;
  status?: string | number;
  messageCount?: number;
}

export interface AiTenantSettings {
  isEnabled: boolean;
  monthlyRequestLimit: number;
  maxRequestsPerMinute: number;
  allowedModels?: string[];
  retentionDays?: number;
}

export interface AiUsage {
  tenantId?: number;
  totalRequests?: number;
  monthlyRequestLimit?: number;
  totalTokens?: number;
  inputTokens?: number;
  outputTokens?: number;
  remainingRequests?: number;
  estimatedCost?: number;
  lastResetDate?: string;
}

export interface AiChatPayload {
  conversationId?: number | null;
  message: string;
}

export interface AiChatResponse {
  isSuccess: boolean;
  message?: string;
  data: string | {
    conversationId?: number;
    messageId?: number;
    answer?: string;
    content?: string;
    message?: string;
    createdAt?: string;
    sources?: AiSource[];
    grounded?: boolean;
  };
  statusCode?: number;
}

