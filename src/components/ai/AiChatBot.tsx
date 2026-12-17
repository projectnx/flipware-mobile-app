import React, { useState, useEffect, useRef } from "react";
import {
  Sparkles,
  X,
  Send,
  Loader2,
  Plus,
  Trash2,
  Clock,
  Maximize2,
  Minimize2,
  Settings,
  ChevronLeft,
  ChevronRight,
  Bot,
  User as UserIcon,
  Copy,
  Check,
  FileText,
  AlertCircle,
  Search,
  ExternalLink,
  Wallet,
  CreditCard,
} from "lucide-react";
import { apiService } from "../../services/api";
import { useAuth } from "../../contexts/AuthContext";
import { AiMarkdownRenderer } from "./AiMarkdownRenderer";
import { AiSettingsModal } from "./AiSettingsModal";
import { AiBillingModal } from "./AiBillingModal";
import { showError, showSuccess } from "../../services/toast";
import type { AiConversation, AiMessage, AiSource } from "../../types/aiChat";
import { Link } from "react-router-dom";

export const AiChatBot: React.FC = () => {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showBillingModal, setShowBillingModal] = useState(false);
  const [billingModalTab, setBillingModalTab] = useState<"plans" | "wallet">("plans");
  const [isBillingError, setIsBillingError] = useState(false);

  // Conversations & Messages
  const [conversations, setConversations] = useState<AiConversation[]>([]);
  const [loadingConversations, setLoadingConversations] = useState(false);
  const [activeConversationId, setActiveConversationId] = useState<number | null>(null);
  const [messages, setMessages] = useState<AiMessage[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);

  // Input & Sending
  const [inputValue, setInputValue] = useState("");
  const [sending, setSending] = useState(false);
  const [historySearch, setHistorySearch] = useState("");
  const [copiedMsgId, setCopiedMsgId] = useState<number | null>(null);
  const [lastError, setLastError] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const tenantId = (user?.tenantId ?? user?.customerId) as any;
  const isSuperAdmin =
    user?.userRoleName === "SuperAdmin" ||
    user?.role === "SuperAdmin";
  const isTenantAdmin =
    user?.userRoleName === "TenantAdmin" ||
    user?.role === "TenantAdmin";

  // Load conversations when history opened or chat opened
  useEffect(() => {
    if (isOpen) {
      loadConversations();
    }
  }, [isOpen]);

  // Load messages whenever activeConversationId changes
  useEffect(() => {
    if (activeConversationId) {
      loadConversationMessages(activeConversationId);
    } else {
      setMessages([]);
    }
  }, [activeConversationId]);

  // Scroll to bottom when messages update
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, sending]);

  const loadConversations = async () => {
    setLoadingConversations(true);
    try {
      const res = await apiService.getAiConversations(1, 30);
      let list: AiConversation[] = [];
      if (Array.isArray(res)) {
        list = res;
      } else if (res?.data && Array.isArray(res.data)) {
        list = res.data;
      } else if (res?.items && Array.isArray(res.items)) {
        list = res.items;
      }
      setConversations(list);
    } catch (err) {
      console.warn("Failed to load conversations:", err);
    } finally {
      setLoadingConversations(false);
    }
  };

  const loadConversationMessages = async (convId: number) => {
    setLoadingMessages(true);
    setLastError(null);
    try {
      const res = await apiService.getAiConversationMessages(convId, 1, 50);
      let list: AiMessage[] = [];
      if (Array.isArray(res)) {
        list = res;
      } else if (res?.data && Array.isArray(res.data)) {
        list = res.data;
      } else if (res?.items && Array.isArray(res.items)) {
        list = res.items;
      }

      list.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
      setMessages(list);
    } catch (err: any) {
      console.warn("Failed to load messages:", err);
      setLastError(err?.message || "Failed to load conversation messages");
    } finally {
      setLoadingMessages(false);
    }
  };

  const handleStartNewChat = () => {
    setActiveConversationId(null);
    setMessages([]);
    setShowHistory(false);
    setLastError(null);
    setInputValue("");
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  };

  const handleDeleteConversation = async (e: React.MouseEvent, convId: number) => {
    e.stopPropagation();
    try {
      await apiService.deleteAiConversation(convId);
      setConversations((prev) => prev.filter((c) => c.id !== convId));
      if (activeConversationId === convId) {
        handleStartNewChat();
      }
      showSuccess("Conversation deleted");
    } catch (err: any) {
      showError(err?.message || "Failed to delete conversation");
    }
  };

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend ?? inputValue).trim();
    if (!text || sending) return;

    setLastError(null);
    const userMsgId = Date.now();
    const optimisticUserMsg: AiMessage = {
      id: userMsgId,
      conversationId: activeConversationId || 0,
      role: "user",
      content: text,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, optimisticUserMsg]);
    setInputValue("");
    setSending(true);

    try {
      const res = await apiService.postAiChat({
        conversationId: activeConversationId && activeConversationId > 0 ? activeConversationId : undefined,
        message: text,
      });

      let assistantAnswer = "";
      let newConvId: number | undefined = undefined;
      let returnedSources: AiSource[] | undefined = undefined;

      if (typeof res?.data === "string") {
        assistantAnswer = res.data;
      } else if (res?.data && typeof res.data === "object") {
        assistantAnswer =
          res.data.answer ||
          res.data.content ||
          res.data.message ||
          "";
        newConvId = res.data.conversationId;
        returnedSources = res.data.sources;
      } else if (typeof res?.message === "string" && !res.data) {
        assistantAnswer = res.message;
      }

      if (!assistantAnswer) {
        assistantAnswer = "I received your message, but no content was returned by the model.";
      }

      if (newConvId && (!activeConversationId || activeConversationId !== newConvId)) {
        setActiveConversationId(newConvId);
        loadConversations();
      }

      const assistantMsg: AiMessage = {
        id: Date.now() + 1,
        conversationId: newConvId || activeConversationId || 0,
        role: "assistant",
        content: assistantAnswer,
        createdAt: new Date().toISOString(),
        sources: returnedSources,
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: any) {
      console.error("AI Chat Error:", err);
      const errMsg = err?.message || "Failed to get response from AI. Please try again.";
      setLastError(errMsg);
      const is402 = err?.status === 402 || err?.response?.statusCode === 402 ||
        errMsg.toLowerCase().includes("plan") ||
        errMsg.toLowerCase().includes("fund") ||
        errMsg.toLowerCase().includes("wallet") ||
        errMsg.toLowerCase().includes("credit") ||
        errMsg.toLowerCase().includes("subscription");
      setIsBillingError(Boolean(is402));
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleCopyMessage = async (content: string, id: number) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedMsgId(id);
      setTimeout(() => setCopiedMsgId(null), 2000);
    } catch {
      // ignore
    }
  };

  const quickPrompts = [
    "How do I create and dispatch a new Job?",
    "Summarize pending vendor assignments",
    "How are SLA breach hours computed?",
    "How can I generate custom Job Completion Reports?",
  ];

  const filteredConversations = conversations.filter((c) =>
    (c.title || `Conversation #${c.id}`)
      .toLowerCase()
      .includes(historySearch.toLowerCase())
  );

  return (
    <>
      {/* Floating Launcher Button */}
      {!isOpen && (
        <div className="fixed bottom-[calc(5.75rem+env(safe-area-inset-bottom))] right-3 lg:bottom-6 lg:right-6 z-40 group">
          <div className="absolute -inset-1 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 opacity-60 blur-md group-hover:opacity-100 transition duration-300 animate-pulse" />
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            aria-label="Open Flipware AI Assistant"
            className="relative flex items-center gap-2 px-3 py-2 sm:px-4 sm:py-3 rounded-full bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 hover:from-blue-700 hover:to-indigo-800 text-white shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95 transition-all duration-200 border border-white/20"
          >
            <div className="relative">
              <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-amber-300" />
              <span className="absolute -top-1 -right-1 w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-emerald-400 border-2 border-indigo-700 animate-ping" />
              <span className="absolute -top-1 -right-1 w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-emerald-400 border-2 border-indigo-700" />
            </div>
            <div className="flex flex-col text-left leading-tight">
              <span className="text-[11px] sm:text-xs font-bold tracking-wide">Flipware AI</span>
              <span className="text-[9px] sm:text-[10px] text-emerald-200 font-medium">Assistant</span>
            </div>
          </button>
        </div>
      )}

      {/* Floating Chat Window */}
      {isOpen && (
        <div
          className={`fixed z-50 transition-all duration-300 flex flex-col shadow-2xl rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 ${
            isExpanded
              ? "top-[max(0.5rem,env(safe-area-inset-top))] bottom-[max(0.5rem,env(safe-area-inset-bottom))] left-2 right-2 md:inset-10 md:bottom-6 md:right-6 md:top-12 md:left-auto md:w-[760px] md:h-[82vh]"
              : "top-[max(0.75rem,env(safe-area-inset-top))] bottom-[calc(5.25rem+env(safe-area-inset-bottom))] left-2 right-2 md:top-auto md:left-auto md:bottom-6 md:right-6 md:w-[460px] md:h-[640px] md:max-h-[88vh]"
          }`}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-gray-900 dark:text-white select-none shadow-xs">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setShowHistory(!showHistory)}
                title="Conversation History"
                className={`p-1.5 rounded-lg transition ${
                  showHistory
                    ? "bg-blue-600 text-white"
                    : "text-gray-500 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <Clock className="w-4 h-4" />
              </button>

              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-sm">
                <Bot className="w-4 h-4" />
              </div>

              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="text-xs font-bold tracking-tight text-gray-900 dark:text-white">Flipware AI</h3>
                  <span className="text-[9px] uppercase px-1.5 py-0.2 rounded font-semibold bg-emerald-50 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                    RAG
                  </span>
                </div>
                <p className="text-[10px] text-gray-500 dark:text-gray-400 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  Roster Knowledge Engine
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => { setBillingModalTab(isSuperAdmin ? "admin" : "plans"); setShowBillingModal(true); }}
                title={isSuperAdmin ? "AI Platform Plans & Controls" : "AI Plans & Prepaid Wallet"}
                className="p-1.5 rounded-lg text-gray-500 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 transition"
              >
                <CreditCard className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              </button>

              {(isSuperAdmin || isTenantAdmin) && (
                <Link
                  to="/admin/ai-assistant"
                  onClick={() => setIsOpen(false)}
                  title="Open Full Page Workspace"
                  className="p-1.5 rounded-lg text-gray-500 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 transition"
                >
                  <ExternalLink className="w-4 h-4" />
                </Link>
              )}

              {isTenantAdmin && (
                <button
                  type="button"
                  onClick={() => setShowSettings(true)}
                  title="Tenant Quota & Settings"
                  className="p-1.5 rounded-lg text-gray-500 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 transition"
                >
                  <Settings className="w-4 h-4" />
                </button>
              )}

              <button
                type="button"
                onClick={() => setIsExpanded(!isExpanded)}
                title={isExpanded ? "Collapse" : "Expand"}
                className="p-1.5 rounded-lg text-gray-500 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 transition hidden sm:inline-flex"
              >
                {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title="Close"
                className="p-1.5 rounded-lg text-gray-500 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Main Body with Sidebar Drawer */}
          <div className="relative flex-1 flex overflow-hidden bg-gray-50/70 dark:bg-gray-950/70">
            {/* Conversation History Drawer */}
            <div
              className={`absolute inset-y-0 left-0 z-20 w-72 max-w-[85%] bg-white dark:bg-gray-850 border-r border-gray-200 dark:border-gray-800 flex flex-col transition-transform duration-300 shadow-xl ${
                showHistory ? "translate-x-0" : "-translate-x-full"
              }`}
            >
              <div className="p-3 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between gap-2 bg-gray-50/60 dark:bg-gray-900/60">
                <button
                  type="button"
                  onClick={handleStartNewChat}
                  className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition shadow-sm"
                >
                  <Plus className="w-3.5 h-3.5" /> New Chat
                </button>
                <button
                  type="button"
                  onClick={() => setShowHistory(false)}
                  className="p-2 rounded-lg text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
              </div>

              {/* Search History */}
              <div className="p-2 border-b border-gray-200 dark:border-gray-800">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search past chats..."
                    value={historySearch}
                    onChange={(e) => setHistorySearch(e.target.value)}
                    className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>

              {/* List */}
              <div className="flex-1 overflow-y-auto p-2 space-y-1 custom-scrollbar">
                {loadingConversations ? (
                  <div className="py-8 flex flex-col items-center justify-center gap-2 text-gray-400">
                    <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
                    <span className="text-xs">Loading history...</span>
                  </div>
                ) : filteredConversations.length === 0 ? (
                  <div className="py-8 text-center text-xs text-gray-400">
                    No conversations found.
                  </div>
                ) : (
                  filteredConversations.map((conv) => {
                    const isSelected = activeConversationId === conv.id;
                    return (
                      <div
                        key={conv.id}
                        onClick={() => {
                          setActiveConversationId(conv.id);
                          setShowHistory(false);
                        }}
                        className={`group flex items-center justify-between p-2.5 rounded-lg cursor-pointer text-xs transition ${
                          isSelected
                            ? "bg-blue-50 text-blue-700 font-semibold dark:bg-blue-900/40 dark:text-blue-300 border border-blue-200 dark:border-blue-800"
                            : "hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300"
                        }`}
                      >
                        <div className="truncate flex-1 pr-2">
                          <p className="truncate">{conv.title || `Conversation #${conv.id}`}</p>
                          <span className="text-[10px] text-gray-400 font-normal">
                            {new Date(conv.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => handleDeleteConversation(e, conv.id)}
                          title="Delete"
                          className="opacity-100 sm:opacity-0 sm:group-hover:opacity-100 p-1 rounded hover:bg-rose-50 dark:hover:bg-rose-900/30 text-gray-400 hover:text-rose-600 dark:hover:text-rose-400 transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Conversation Timeline */}
            <div className="flex-1 flex flex-col overflow-hidden">
              <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
                {loadingMessages ? (
                  <div className="h-full flex flex-col items-center justify-center gap-3 text-gray-400">
                    <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
                    <span className="text-xs">Loading conversation thread...</span>
                  </div>
                ) : messages.length === 0 ? (
                  /* Welcome empty screen */
                  <div className="py-6 flex flex-col items-center text-center space-y-4">
                    <div className="w-14 h-14 rounded-2xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400 shadow-sm border border-blue-200 dark:border-blue-800">
                      <Sparkles className="w-7 h-7" />
                    </div>
                    <div className="max-w-xs space-y-1">
                      <h4 className="text-sm font-bold text-gray-900 dark:text-white">
                        How can I help you today?
                      </h4>
                      <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
                        I am connected to your Roster workspace documents, SLAs, jobs, and reports.
                        Ask me anything!
                      </p>
                    </div>

                    {/* Quick suggestion chips */}
                    <div className="w-full space-y-2 pt-2">
                      <p className="text-[11px] font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
                        Suggested questions
                      </p>
                      <div className="grid grid-cols-1 gap-2">
                        {quickPrompts.map((q, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleSendMessage(q)}
                            className="w-full text-left p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-blue-300 dark:hover:border-blue-500/50 hover:bg-blue-50/50 dark:hover:bg-gray-750 text-xs text-gray-800 dark:text-gray-200 transition shadow-xs flex items-center justify-between group"
                          >
                            <span className="group-hover:text-blue-600 dark:group-hover:text-blue-400 transition font-medium">
                              {q}
                            </span>
                            <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition shrink-0 ml-1" />
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Messages Timeline */
                  messages.map((msg) => {
                    const isUser = msg.role === "user";
                    return (
                      <div
                        key={msg.id}
                        className={`flex gap-2.5 ${isUser ? "justify-end" : "justify-start"}`}
                      >
                        {!isUser && (
                          <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center shrink-0 shadow-xs mt-0.5">
                            <Bot className="w-4 h-4" />
                          </div>
                        )}

                        <div
                          className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs shadow-sm space-y-2 ${
                            isUser
                              ? "bg-blue-600 text-white rounded-br-xs"
                              : "bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 rounded-bl-xs"
                          }`}
                        >
                          {isUser ? (
                            <p className="whitespace-pre-wrap leading-relaxed font-normal">{msg.content}</p>
                          ) : (
                            <div>
                              <AiMarkdownRenderer content={msg.content} />

                              {/* Source Citations */}
                              {msg.sources && msg.sources.length > 0 && (
                                <div className="mt-3 pt-2.5 border-t border-gray-200 dark:border-gray-700 space-y-1.5">
                                  <div className="flex items-center gap-1 text-[11px] font-semibold text-gray-500 dark:text-gray-400">
                                    <FileText className="w-3 h-3 text-blue-600 dark:text-blue-400" /> Sources & References:
                                  </div>
                                  <div className="flex flex-wrap gap-1.5">
                                    {msg.sources.map((src, sIdx) => (
                                      <span
                                        key={sIdx}
                                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-gray-100 dark:bg-gray-700 text-[10px] text-gray-800 dark:text-gray-200 border border-gray-200 dark:border-gray-600"
                                      >
                                        <span className="font-medium truncate max-w-[140px]">
                                          {src.documentName}
                                        </span>
                                        {src.pageNumber && (
                                          <span className="text-blue-600 dark:text-blue-400 font-bold">
                                            p.{src.pageNumber}
                                          </span>
                                        )}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* Footer action */}
                              <div className="mt-2 pt-1 flex items-center justify-between text-[10px] text-gray-400 dark:text-gray-400 border-t border-gray-100 dark:border-gray-750">
                                <span>{new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                                <button
                                  type="button"
                                  onClick={() => handleCopyMessage(msg.content, msg.id)}
                                  className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition flex items-center gap-1"
                                >
                                  {copiedMsgId === msg.id ? (
                                    <>
                                      <Check className="w-3 h-3 text-emerald-500" />
                                      <span className="text-emerald-500 font-medium">Copied</span>
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="w-3 h-3" />
                                      <span>Copy</span>
                                    </>
                                  )}
                                </button>
                              </div>
                            </div>
                          )}
                        </div>

                        {isUser && (
                          <div className="w-7 h-7 rounded-lg bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 flex items-center justify-center shrink-0 shadow-xs mt-0.5">
                            <UserIcon className="w-4 h-4" />
                          </div>
                        )}
                      </div>
                    );
                  })
                )}

                {/* Sending typing indicator */}
                {sending && (
                  <div className="flex gap-2.5 items-start">
                    <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                      <Bot className="w-4 h-4" />
                    </div>
                    <div className="rounded-2xl rounded-bl-xs px-4 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-xs flex items-center gap-2 text-xs text-gray-600 dark:text-gray-300">
                      <Loader2 className="w-4 h-4 animate-spin text-blue-600 dark:text-blue-400" />
                      <span>Thinking & searching documents...</span>
                    </div>
                  </div>
                )}

                {/* Error Banner with Billing CTA */}
                {lastError && (
                  <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300 flex items-start justify-between gap-2 shadow-xs">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                      <div className="space-y-1">
                        <span className="font-semibold">{lastError}</span>
                        {isBillingError && (
                          <div className="flex items-center gap-1.5 pt-1">
                            <button
                              type="button"
                              onClick={() => { setBillingModalTab(isSuperAdmin ? "admin" : "plans"); setShowBillingModal(true); }}
                              className="px-2 py-0.5 rounded bg-blue-600 text-white font-medium text-[10px] hover:bg-blue-700 transition"
                            >
                              {isSuperAdmin ? "Manage Plans" : "Choose Plan"}
                            </button>
                            {!isSuperAdmin && (
                              <button
                                type="button"
                                onClick={() => { setBillingModalTab("wallet"); setShowBillingModal(true); }}
                                className="px-2 py-0.5 rounded bg-emerald-600 text-white font-medium text-[10px] hover:bg-emerald-700 transition"
                              >
                                Top Up Wallet
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => { setLastError(null); setIsBillingError(false); }}
                      className="p-1 hover:bg-rose-100 dark:hover:bg-rose-900 rounded"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Composer */}
              <div className="p-3 border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
                <div className="relative flex items-end gap-2 bg-gray-50 dark:bg-gray-800 rounded-xl p-1.5 border border-gray-200 dark:border-gray-700 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20 transition">
                  <textarea
                    ref={textareaRef}
                    rows={1}
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Ask Flipware AI a question... (Shift+Enter for newline)"
                    disabled={sending}
                    className="flex-1 bg-transparent border-0 text-xs text-gray-900 dark:text-white focus:outline-none resize-none px-2 py-1.5 max-h-24 custom-scrollbar placeholder:text-gray-400 dark:placeholder:text-gray-500"
                  />
                  <button
                    type="button"
                    onClick={() => handleSendMessage()}
                    disabled={!inputValue.trim() || sending}
                    className="p-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition disabled:opacity-40 disabled:cursor-not-allowed shadow-xs shrink-0"
                  >
                    {sending ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Send className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
                <div className="flex items-center justify-between mt-1.5 px-1 text-[10px] text-gray-500 dark:text-gray-400">
                  <span>Press Enter to send</span>
                  <span>Flipware AI may verify with RAG documents</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Settings Modal - only for Tenant Admin */}
      {isTenantAdmin && (
        <AiSettingsModal
          isOpen={showSettings}
          onClose={() => setShowSettings(false)}
          tenantId={tenantId}
        />
      )}

      {/* AI Billing & Wallet Modal */}
      <AiBillingModal
        isOpen={showBillingModal}
        onClose={() => setShowBillingModal(false)}
        initialTab={billingModalTab}
      />
    </>
  );
};

export default AiChatBot;
