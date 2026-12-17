import React, { useState, useEffect, useRef } from "react";
import {
  Sparkles,
  Send,
  Loader2,
  Plus,
  Trash2,
  Settings,
  Bot,
  User as UserIcon,
  Copy,
  Check,
  FileText,
  AlertCircle,
  Search,
  RefreshCw,
  Activity,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Wallet,
  CreditCard,
  Coins,
} from "lucide-react";
import { apiService } from "../services/api";
import { useAuth } from "../contexts/AuthContext";
import { AiMarkdownRenderer } from "../components/ai/AiMarkdownRenderer";
import { AiSettingsModal } from "../components/ai/AiSettingsModal";
import { AiBillingModal } from "../components/ai/AiBillingModal";
import type { AiWallet } from "../types/aiBilling";
import { showError, showSuccess } from "../services/toast";
import type { AiConversation, AiMessage, AiSource, AiUsage } from "../types/aiChat";

export const AiAssistantPage: React.FC = () => {
  const { user } = useAuth();

  // Conversations & Messages
  const [conversations, setConversations] = useState<AiConversation[]>([]);
  const [loadingConversations, setLoadingConversations] = useState(false);
  const [activeConversationId, setActiveConversationId] = useState<number | null>(null);
  const [messages, setMessages] = useState<AiMessage[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);

  // Usage & Quota
  const [usage, setUsage] = useState<AiUsage | null>(null);

  // Input & UI States
  const [inputValue, setInputValue] = useState("");
  const [sending, setSending] = useState(false);
  const [historySearch, setHistorySearch] = useState("");
  const [copiedMsgId, setCopiedMsgId] = useState<number | null>(null);
  const [lastError, setLastError] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [wallet, setWallet] = useState<AiWallet | null>(null);
  const [showBillingModal, setShowBillingModal] = useState(false);
  const [billingModalTab, setBillingModalTab] = useState<"plans" | "wallet">("plans");
  const [isBillingError, setIsBillingError] = useState(false);
  const [showMobileHistory, setShowMobileHistory] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const tenantId = (user?.tenantId ?? user?.customerId) as any;
  const isSuperAdmin =
    user?.userRoleName === "SuperAdmin" ||
    user?.role === "SuperAdmin";
  const isTenantAdmin =
    user?.userRoleName === "TenantAdmin" ||
    user?.role === "TenantAdmin";

  useEffect(() => {
    loadConversations();
    loadUsage();
    loadWallet();
  }, [tenantId]);

  useEffect(() => {
    if (activeConversationId) {
      loadConversationMessages(activeConversationId);
    } else {
      setMessages([]);
    }
  }, [activeConversationId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  const loadConversations = async () => {
    setLoadingConversations(true);
    try {
      const res = await apiService.getAiConversations(1, 50);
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

  const loadWallet = async () => {
    if (isSuperAdmin) return;
    try {
      const res = await apiService.getAiWallet();
      const d = res?.data || res;
      if (d && typeof d === "object") {
        setWallet(d);
      }
    } catch {
      // ignore
    }
  };

  const loadUsage = async () => {
    try {
      const res = await apiService.getAiUsage(tenantId);
      const data = res?.data || res;
      if (data && typeof data === "object") {
        setUsage(data);
      }
    } catch (err) {
      console.warn("Failed to load usage:", err);
    }
  };

  const loadConversationMessages = async (convId: number) => {
    setLoadingMessages(true);
    setLastError(null);
    try {
      const res = await apiService.getAiConversationMessages(convId, 1, 100);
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
      loadUsage();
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

  const categoryPrompts = [
    {
      category: "Operations & Jobs",
      items: [
        "How do I create and dispatch a new Job?",
        "What are the steps to assign a backup vendor?",
      ],
    },
    {
      category: "SLA & Compliance",
      items: [
        "Explain SLA breach calculation rules",
        "How does response time tracking work?",
      ],
    },
    {
      category: "Reports & Exports",
      items: [
        "How do I customize Job Completion Reports?",
        "What analytics can be exported to Excel?",
      ],
    },
  ];

  const filteredConversations = conversations.filter((c) =>
    (c.title || `Conversation #${c.id}`)
      .toLowerCase()
      .includes(historySearch.toLowerCase())
  );

  const activeConv = conversations.find((c) => c.id === activeConversationId);
  const totalReqs = usage?.totalRequests ?? 0;
  const limitReqs = usage?.monthlyRequestLimit || 100000;
  const usagePercent = Math.min(Math.round((totalReqs / limitReqs) * 100), 100);

  return (
    <div className="h-[calc(100dvh-10.5rem)] lg:h-[calc(100vh-8.5rem)] mb-2 lg:mb-0 flex flex-col rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 overflow-hidden shadow-sm">
      {/* Top Workspace Header */}
      <div className="min-h-14 px-3 sm:px-6 py-2.5 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setShowMobileHistory((prev) => !prev)}
            title="Toggle conversation history"
            className="md:hidden p-2 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <FileText className="w-4 h-4" />
          </button>
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-sm shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-sm font-bold text-gray-900 dark:text-white truncate">
                Flipware Generative AI & RAG Assistant
              </h1>
              <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                <CheckCircle2 className="w-3 h-3" /> RAG Knowledge Base Active
              </span>
            </div>
            <p className="hidden sm:block text-[11px] text-gray-500 dark:text-gray-400">
              Context-aware retrieval from company docs, SLAs, jobs & operational logs
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Wallet Balance Pill - only for non-SuperAdmin */}
          {!isSuperAdmin && (
            <button
              type="button"
              onClick={() => { setBillingModalTab("wallet"); setShowBillingModal(true); }}
              title="View AI Wallet & Prepaid Balance"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs hover:border-blue-400 transition"
            >
              <Wallet className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              <span className="text-gray-500 dark:text-gray-400">Wallet:</span>
              <span className="font-bold text-emerald-600 dark:text-emerald-400">
                {wallet?.currency || "ZAR"} {(wallet?.availableBalance ?? 0).toFixed(2)}
              </span>
            </button>
          )}

          {/* AI Plans Button */}
          <button
            type="button"
            onClick={() => { setBillingModalTab(isSuperAdmin ? "admin" : "plans"); setShowBillingModal(true); }}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-gray-300 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-200 transition shadow-xs"
          >
            <CreditCard className="w-3.5 h-3.5 text-blue-600" />
            <span>{isSuperAdmin ? "AI Plans & Controls" : "AI Plans & Top-up"}</span>
          </button>

          {isTenantAdmin && (
            <button
              type="button"
              onClick={() => setShowSettings(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-gray-300 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-200 transition shadow-xs"
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Tenant Limits & Quota</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              loadConversations();
              loadUsage();
            }}
            title="Refresh Conversations"
            className="p-1.5 rounded-lg border border-gray-300 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300 transition"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Workspace: Left Conversations Sidebar + Right Chat Canvas */}
      <div className="relative flex-1 flex overflow-hidden">
        {/* Left Sidebar (drawer on mobile, static on md+) */}
        <div
          className={`${
            showMobileHistory ? "flex absolute inset-y-0 left-0 z-20 w-72 shadow-xl bg-white dark:bg-gray-900" : "hidden"
          } md:flex md:static md:w-72 lg:w-80 border-r border-gray-200 dark:border-gray-800 bg-gray-50/95 dark:bg-gray-900/95 flex-col shrink-0`}
        >
          {/* New Chat Button */}
          <div className="p-3 border-b border-gray-200 dark:border-gray-800">
            <button
              type="button"
              onClick={handleStartNewChat}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-xl bg-blue-600 text-white hover:bg-blue-700 transition shadow-sm"
            >
              <Plus className="w-4 h-4" /> Start New Conversation
            </button>
          </div>

          {/* Search Box */}
          <div className="p-3 border-b border-gray-200 dark:border-gray-800">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" />
              <input
                type="text"
                placeholder="Search conversations..."
                value={historySearch}
                onChange={(e) => setHistorySearch(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>

          {/* Conversation List */}
          <div className="flex-1 overflow-y-auto p-2 space-y-1 custom-scrollbar">
            {loadingConversations ? (
              <div className="py-12 flex flex-col items-center justify-center gap-2 text-gray-400">
                <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
                <span className="text-xs">Loading conversations...</span>
              </div>
            ) : filteredConversations.length === 0 ? (
              <div className="py-12 text-center text-xs text-gray-400">
                No past conversations found.
              </div>
            ) : (
              filteredConversations.map((conv) => {
                const isSelected = activeConversationId === conv.id;
                return (
                  <div
                    key={conv.id}
                    onClick={() => {
                      setActiveConversationId(conv.id);
                      setShowMobileHistory(false);
                    }}
                    className={`group flex items-center justify-between p-3 rounded-xl cursor-pointer text-xs transition ${
                      isSelected
                        ? "bg-blue-50 text-blue-700 font-semibold dark:bg-blue-900/40 dark:text-blue-300 border border-blue-200 dark:border-blue-800"
                        : "hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300"
                    }`}
                  >
                    <div className="truncate flex-1 pr-2">
                      <p className="truncate text-xs font-medium">
                        {conv.title || `Conversation #${conv.id}`}
                      </p>
                      <span className="text-[10px] text-gray-400 font-normal">
                        {new Date(conv.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => handleDeleteConversation(e, conv.id)}
                      title="Delete Conversation"
                      className="opacity-100 sm:opacity-0 sm:group-hover:opacity-100 p-1.5 rounded hover:bg-rose-50 dark:hover:bg-rose-900/30 text-gray-400 hover:text-rose-600 dark:hover:text-rose-400 transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })
            )}
          </div>

          {/* Quota & Usage Widget at Bottom of Sidebar */}
          <div className="p-4 border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-850 space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-gray-700 dark:text-gray-300">
              <span className="flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" /> Monthly Quota
              </span>
              <span className="text-[11px] text-gray-500 font-normal">
                {usagePercent}%
              </span>
            </div>

            <div className="w-full h-2 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden">
              <div
                className={`h-full transition-all duration-300 rounded-full ${
                  usagePercent > 85 ? "bg-rose-500" : usagePercent > 60 ? "bg-amber-500" : "bg-blue-600"
                }`}
                style={{ width: `${usagePercent}%` }}
              />
            </div>

            <div className="flex justify-between text-[11px] text-gray-500 dark:text-gray-400 pt-0.5">
              <span>{totalReqs.toLocaleString()} reqs</span>
              <span>{(usage?.remainingRequests ?? (limitReqs - totalReqs)).toLocaleString()} left</span>
            </div>
          </div>
        </div>

        {/* Right Chat Canvas */}
        <div className="flex-1 flex flex-col bg-gray-50/50 dark:bg-gray-950/50 overflow-hidden">
          {/* Chat Canvas Header */}
          <div className="min-h-12 px-3 sm:px-6 py-2 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 flex flex-wrap items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-xs font-semibold text-gray-800 dark:text-gray-200 truncate">
                {activeConv ? activeConv.title || `Conversation #${activeConv.id}` : "New Conversation"}
              </span>
              {messages.length > 0 && (
                <span className="text-[11px] text-gray-400 shrink-0">
                  ({messages.length} messages)
                </span>
              )}
            </div>

            <div className="hidden sm:flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 shrink-0">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              <span>Enterprise Grounded Answers</span>
            </div>
          </div>

          {/* Messages Scroll Area */}
          <div className="flex-1 overflow-y-auto p-3.5 sm:p-6 space-y-4 sm:space-y-5 custom-scrollbar">
            {loadingMessages ? (
              <div className="h-full flex flex-col items-center justify-center gap-3 text-gray-400">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                <span className="text-sm">Loading conversation thread...</span>
              </div>
            ) : messages.length === 0 ? (
              /* Empty Hero State */
              <div className="max-w-3xl mx-auto py-10 flex flex-col items-center text-center space-y-6">
                <div className="w-16 h-16 rounded-2xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400 shadow-sm border border-blue-200 dark:border-blue-800">
                  <Sparkles className="w-8 h-8" />
                </div>

                <div className="space-y-2">
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                    Welcome to the Flipware AI Assistant
                  </h2>
                  <p className="text-sm text-gray-600 dark:text-gray-300 max-w-xl mx-auto leading-relaxed">
                    Powered by Retrieval-Augmented Generation (RAG). Ask questions about your jobs,
                    dispatch policies, SLA rules, vendor assignments, or generate custom reports.
                  </p>
                </div>

                {/* Categorized Suggestions */}
                <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 text-left">
                  {categoryPrompts.map((cat, cIdx) => (
                    <div
                      key={cIdx}
                      className="p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-850 shadow-xs space-y-2.5"
                    >
                      <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                        {cat.category}
                      </span>
                      <div className="space-y-1.5">
                        {cat.items.map((item, iIdx) => (
                          <button
                            key={iIdx}
                            type="button"
                            onClick={() => handleSendMessage(item)}
                            className="w-full text-left p-2.5 rounded-lg text-xs text-gray-800 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition flex items-center justify-between group"
                          >
                            <span className="group-hover:text-blue-600 dark:group-hover:text-blue-400 transition font-medium">{item}</span>
                            <ArrowRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition shrink-0 ml-1" />
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              /* Message List */
              <div className="max-w-4xl mx-auto space-y-6">
                {messages.map((msg) => {
                  const isUser = msg.role === "user";
                  return (
                    <div
                      key={msg.id}
                      className={`flex gap-3 ${isUser ? "justify-end" : "justify-start"}`}
                    >
                      {!isUser && (
                        <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center shrink-0 shadow-sm mt-1">
                          <Bot className="w-4 h-4" />
                        </div>
                      )}

                      <div
                        className={`max-w-[80%] rounded-2xl px-5 py-3.5 text-sm shadow-sm space-y-3 ${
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
                              <div className="mt-4 pt-3 border-t border-gray-200 dark:border-gray-700 space-y-2">
                                <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 dark:text-gray-400">
                                  <FileText className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" /> Sources & Grounded
                                  Documents:
                                </div>
                                <div className="flex flex-wrap gap-2">
                                  {msg.sources.map((src, sIdx) => (
                                    <span
                                      key={sIdx}
                                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-gray-100 dark:bg-gray-700 text-xs text-gray-800 dark:text-gray-200 border border-gray-200 dark:border-gray-600"
                                    >
                                      <span className="font-medium">{src.documentName}</span>
                                      {src.pageNumber && (
                                        <span className="text-blue-600 dark:text-blue-400 font-bold">
                                          Page {src.pageNumber}
                                        </span>
                                      )}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Message actions footer */}
                            <div className="mt-3 pt-1 flex items-center justify-between text-xs text-gray-400 dark:text-gray-400 border-t border-gray-100 dark:border-gray-750">
                              <span>
                                {new Date(msg.createdAt).toLocaleTimeString([], {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleCopyMessage(msg.content, msg.id)}
                                className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition flex items-center gap-1 text-xs"
                              >
                                {copiedMsgId === msg.id ? (
                                  <>
                                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                                    <span className="text-emerald-500 font-medium">Copied</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3.5 h-3.5" />
                                    <span>Copy response</span>
                                  </>
                                )}
                              </button>
                            </div>
                          </div>
                        )}
                      </div>

                      {isUser && (
                        <div className="w-8 h-8 rounded-xl bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 flex items-center justify-center shrink-0 shadow-sm mt-1">
                          <UserIcon className="w-4 h-4" />
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* Sending indicator */}
                {sending && (
                  <div className="flex gap-3 items-start">
                    <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                      <Bot className="w-4 h-4" />
                    </div>
                    <div className="rounded-2xl rounded-bl-xs px-5 py-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm flex items-center gap-3 text-sm text-gray-600 dark:text-gray-300">
                      <Loader2 className="w-5 h-5 animate-spin text-blue-600 dark:text-blue-400" />
                      <span>Searching RAG documents and synthesizing answer...</span>
                    </div>
                  </div>
                )}

                {/* Error Banner with Billing CTA */}
                {lastError && (
                  <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-sm text-rose-700 dark:text-rose-300 flex items-start justify-between gap-3 shadow-xs">
                    <div className="flex items-start gap-2.5">
                      <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-rose-600" />
                      <div className="space-y-1">
                        <span className="font-semibold">{lastError}</span>
                        {isBillingError && (
                          <div className="flex items-center gap-2 pt-1.5">
                            <button
                              type="button"
                              onClick={() => { setBillingModalTab(isSuperAdmin ? "admin" : "plans"); setShowBillingModal(true); }}
                              className="px-3 py-1 rounded-lg bg-blue-600 text-white font-medium text-xs hover:bg-blue-700 transition"
                            >
                              {isSuperAdmin ? "Manage AI Plans" : "Choose AI Plan"}
                            </button>
                            {!isSuperAdmin && (
                              <button
                                type="button"
                                onClick={() => { setBillingModalTab("wallet"); setShowBillingModal(true); }}
                                className="px-3 py-1 rounded-lg bg-emerald-600 text-white font-medium text-xs hover:bg-emerald-700 transition"
                              >
                                Top-up Wallet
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
                      Dismiss
                    </button>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>
            )}
          </div>

          {/* Bottom Composer */}
          <div className="p-4 border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shrink-0">
            <div className="max-w-4xl mx-auto">
              <div className="relative flex items-end gap-2 bg-gray-50 dark:bg-gray-800 rounded-2xl p-2 border border-gray-200 dark:border-gray-700 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20 transition shadow-xs">
                <textarea
                  ref={textareaRef}
                  rows={2}
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask Flipware AI a question about jobs, SLA, vendors, or compliance... (Shift+Enter for newline)"
                  disabled={sending}
                  className="flex-1 bg-transparent border-0 text-sm text-gray-900 dark:text-white focus:outline-none resize-none px-3 py-1.5 max-h-32 custom-scrollbar placeholder:text-gray-400 dark:placeholder:text-gray-500"
                />
                <button
                  type="button"
                  onClick={() => handleSendMessage()}
                  disabled={!inputValue.trim() || sending}
                  className="p-3 rounded-xl bg-blue-600 text-white hover:bg-blue-700 transition disabled:opacity-40 disabled:cursor-not-allowed shadow-xs shrink-0"
                >
                  {sending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-1 mt-2 px-1 sm:px-2 text-[11px] sm:text-xs text-gray-500 dark:text-gray-400">
                <span className="hidden sm:inline">Shift + Enter for new line • Enter to send</span>
                <span>Flipware Generative AI grounded with RAG</span>
              </div>
            </div>
          </div>
        </div>
      </div>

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
        onClose={() => {
          setShowBillingModal(false);
          loadWallet();
        }}
        initialTab={billingModalTab}
      />
    </div>
  );
};

export default AiAssistantPage;
