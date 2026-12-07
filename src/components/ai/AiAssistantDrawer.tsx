import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Check,
  Copy,
  Edit3,
  FileText,
  History,
  Image as ImageIcon,
  Maximize2,
  Mic,
  MicOff,
  Minimize2,
  Minus,
  Paperclip,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Search,
  Send,
  Settings2,
  Sparkles,
  Square,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useHumanMap } from '../../context/HumanMapContext';
import { describePageContext, SITE_ORGAN_CATALOG } from '../../data/siteKnowledge';
import { AiMessageRenderer, stripMarkdownForSpeech } from './AiMessageRenderer';
import {
  ALLOWED_AI_MIME_TYPES,
  AiAttachment,
  AiConversation,
  AiMessage,
  AiPersonalization,
  AiStatusResponse,
  DEFAULT_AI_PERSONALIZATION,
  MAX_AI_ATTACHMENTS,
  MAX_AI_FILE_BYTES,
} from './aiTypes';

interface AiAssistantDrawerProps {
  accentColor: string;
  onMinimize: () => void;
  onClose: () => void;
}

const HISTORY_STORAGE_KEY = 'human_map_ai_conversations_v1';
const PREFS_STORAGE_KEY = 'human_map_ai_prefs_v1';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}
interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}
interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}
interface SpeechRecognitionInstanceLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

function getSpeechRecognitionCtor(): (new () => SpeechRecognitionInstanceLike) | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionInstanceLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionInstanceLike;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

function makeGreetingMessage(userName: string): AiMessage {
  const greet = userName.trim() ? `Hello **${userName.trim()}**!` : 'Hello!';
  return {
    id: `welcome-${Date.now()}`,
    role: 'model',
    createdAt: Date.now(),
    text: `${greet} I am **HUMAN MAP AI**, your intelligent anatomy & medical education assistant *(educational learning only — not a substitute for personal medical care)*.\n\nAsk me anything about human organs, physiological pathways, clinical concepts, upload study diagrams or notes, or jump directly to any 3D model in HUMAN MAP.`,
  };
}

function createNewConversation(userName = ''): AiConversation {
  const now = Date.now();
  return {
    id: `conv-${now}-${Math.random().toString(36).slice(2, 7)}`,
    title: 'New Study Session',
    createdAt: now,
    updatedAt: now,
    messages: [makeGreetingMessage(userName)],
  };
}

function loadSavedPrefs(): AiPersonalization {
  try {
    const raw = localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return DEFAULT_AI_PERSONALIZATION;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_AI_PERSONALIZATION,
      ...(parsed && typeof parsed === 'object' ? parsed : {}),
    };
  } catch {
    return DEFAULT_AI_PERSONALIZATION;
  }
}

function loadSavedConversations(saveEnabled: boolean, userName: string): AiConversation[] {
  if (!saveEnabled) return [createNewConversation(userName)];
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [createNewConversation(userName)];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return [createNewConversation(userName)];
    }
    return parsed.slice(0, 30).map((conv: AiConversation) => ({
      ...conv,
      messages: Array.isArray(conv.messages)
        ? conv.messages.map((m) =>
            m.role === 'model' && !m.text?.trim()
              ? {
                  ...m,
                  text: 'Previous response did not complete. Click Retry to ask again.',
                  error: true,
                }
              : m,
          )
        : [makeGreetingMessage(userName)],
    }));
  } catch {
    return [createNewConversation(userName)];
  }
}

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error(`Unable to read "${file.name}".`));
    reader.readAsDataURL(file);
  });
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const AiAssistantDrawer: React.FC<AiAssistantDrawerProps> = ({
  accentColor,
  onMinimize,
  onClose,
}) => {
  const { aiPromptSeed, setAiOpen, openAiWithQuestion } = useHumanMap();
  const location = useLocation();

  const [prefs, setPrefs] = useState<AiPersonalization>(() => loadSavedPrefs());
  const [conversations, setConversations] = useState<AiConversation[]>(() =>
    loadSavedConversations(loadSavedPrefs().saveHistoryLocally, loadSavedPrefs().userName),
  );
  const [activeConvId, setActiveConvId] = useState<string>(() => conversations[0]?.id || '');

  const [panelTab, setPanelTab] = useState<'chat' | 'history' | 'settings'>('chat');
  const [expanded, setExpanded] = useState(false);
  const [aiStatus, setAiStatus] = useState<AiStatusResponse>({
    configured: true,
    model: 'gemini-4-hydrogen',
  });

  const [input, setInput] = useState('');
  const [attachments, setAttachments] = useState<AiAttachment[]>([]);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const [isStreaming, setIsStreaming] = useState(false);
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);

  // History search & rename
  const [historyQuery, setHistoryQuery] = useState('');
  const [editingConvId, setEditingConvId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');

  // Voice Input
  const [speechSupported] = useState(() => Boolean(getSpeechRecognitionCtor()));
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionInstanceLike | null>(null);

  // Voice Output (TTS)
  const [ttsSupported] = useState(
    () => typeof window !== 'undefined' && 'speechSynthesis' in window,
  );
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const [ttsPaused, setTtsPaused] = useState(false);
  const [activeParagraphIdx, setActiveParagraphIdx] = useState<number | null>(null);
  const ttsRunIdRef = useRef(0);

  // Text selection copy helper
  const [selectionCopy, setSelectionCopy] = useState<{
    text: string;
    x: number;
    y: number;
  } | null>(null);
  const [selectionCopiedToast, setSelectionCopiedToast] = useState(false);

  const abortRef = useRef<AbortController | null>(null);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const chatBodyRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const selCopyTimerRef = useRef<number | null>(null);
  const attachmentsRef = useRef<AiAttachment[]>([]);
  attachmentsRef.current = attachments;

  const activeConversation = useMemo(() => {
    return conversations.find((c) => c.id === activeConvId) || conversations[0];
  }, [conversations, activeConvId]);

  useEffect(() => {
    if (!activeConversation && conversations.length > 0) {
      setActiveConvId(conversations[0].id);
    }
  }, [activeConversation, conversations]);

  // Check backend AI availability without exposing secrets
  useEffect(() => {
    let cancelled = false;
    fetch('/api/ai/status')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!cancelled && data && typeof data.configured === 'boolean') {
          setAiStatus(data);
        }
      })
      .catch(() => {
        // Keep optimistic UI until a send attempt reports exact error
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) clearTimeout(copyTimerRef.current);
      if (selCopyTimerRef.current !== null) clearTimeout(selCopyTimerRef.current);
    };
  }, []);

  // Persist personalization preferences
  useEffect(() => {
    try {
      localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore storage quota errors
    }
  }, [prefs]);

  // Persist conversation history if enabled
  useEffect(() => {
    try {
      if (prefs.saveHistoryLocally) {
        localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(conversations.slice(0, 30)));
      } else {
        localStorage.removeItem(HISTORY_STORAGE_KEY);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [conversations, prefs.saveHistoryLocally]);

  // Consume external prompt seed (e.g., "Ask AI" button on Organ page)
  useEffect(() => {
    if (aiPromptSeed && aiPromptSeed.trim()) {
      setPanelTab('chat');
      setInput(aiPromptSeed);
      openAiWithQuestion('');
      requestAnimationFrame(() => {
        textareaRef.current?.focus();
      });
    }
  }, [aiPromptSeed, openAiWithQuestion]);

  // Scroll smoothly on new content
  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConversation?.messages.length, isStreaming]);

  // Cleanup speech / recognition / abort / preview URLs on unmount
  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      recognitionRef.current?.stop();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      if (copyTimerRef.current !== null) clearTimeout(copyTimerRef.current);
      if (selCopyTimerRef.current !== null) clearTimeout(selCopyTimerRef.current);
      attachmentsRef.current.forEach((a) => {
        if (a.previewUrl) URL.revokeObjectURL(a.previewUrl);
      });
    };
  }, []);

  // Context-aware suggested prompts based on active route
  const contextualPrompts = useMemo(() => {
    const path = location.pathname;
    if (path.startsWith('/organs/')) {
      const slug = path.replace('/organs/', '').split('/')[0];
      const organ = SITE_ORGAN_CATALOG.find((o) => o.slug === slug);
      if (organ) {
        return [
          `Explain ${organ.name} anatomy & blood supply step by step`,
          `Give me a 3-question ${organ.specialty} practice quiz`,
          `Compare healthy vs diseased ${organ.name} physiology`,
          `How does ${organ.name} interact with other systems?`,
        ];
      }
    }
    if (path === '/human-map') {
      return [
        'Walk me through major abdominal organs and retroperitoneal structures',
        'Compare pulmonary vs systemic circulation paths',
        'Create a comparison table of endocrine glands',
        'Quiz me on cranial & thoracic landmarks',
      ];
    }
    if (path === '/comparison') {
      return [
        'Compare fatty liver vs cirrhotic liver changes',
        'How does chronic smoking alter alveolar gas exchange?',
        'Explain arterial plaque buildup step by step',
      ];
    }
    return [
      'Explain the cardiac cycle step by step',
      'How does a nephron filter blood and concentrate urine?',
      'Create a table comparing arteries, capillaries, and veins',
      'Give me a 3-question anatomy quiz',
    ];
  }, [location.pathname]);

  const stopSpeech = useCallback(() => {
    ttsRunIdRef.current += 1;
    if (ttsSupported) {
      window.speechSynthesis.cancel();
    }
    setSpeakingMsgId(null);
    setTtsPaused(false);
    setActiveParagraphIdx(null);
  }, [ttsSupported]);

  const speakMessage = useCallback(
    (msg: AiMessage) => {
      if (!ttsSupported) return;
      if (speakingMsgId === msg.id) {
        if (ttsPaused) {
          window.speechSynthesis.resume();
          setTtsPaused(false);
        } else {
          window.speechSynthesis.pause();
          setTtsPaused(true);
        }
        return;
      }

      stopSpeech();
      const paragraphs = stripMarkdownForSpeech(msg.text);
      if (paragraphs.length === 0) return;

      const runId = ++ttsRunIdRef.current;
      setSpeakingMsgId(msg.id);
      setTtsPaused(false);

      const speakNext = (idx: number) => {
        if (ttsRunIdRef.current !== runId || idx >= paragraphs.length) {
          if (ttsRunIdRef.current === runId) {
            setSpeakingMsgId(null);
            setTtsPaused(false);
            setActiveParagraphIdx(null);
          }
          return;
        }
        setActiveParagraphIdx(idx);
        const utter = new SpeechSynthesisUtterance(paragraphs[idx]);
        utter.rate = 1.02;
        utter.onend = () => speakNext(idx + 1);
        utter.onerror = () => {
          if (ttsRunIdRef.current === runId) {
            setSpeakingMsgId(null);
            setTtsPaused(false);
            setActiveParagraphIdx(null);
          }
        };
        window.speechSynthesis.speak(utter);
      };

      speakNext(0);
    },
    [ttsSupported, speakingMsgId, ttsPaused, stopSpeech],
  );

  const toggleVoiceInput = () => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) return;
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }
    try {
      const rec = new Ctor();
      rec.lang = prefs.language === 'Spanish' ? 'es-ES' : prefs.language === 'French' ? 'fr-FR' : 'en-US';
      rec.continuous = false;
      rec.interimResults = true;
      rec.onresult = (event) => {
        let transcript = '';
        for (let i = 0; i < event.results.length; i++) {
          transcript += event.results[i][0]?.transcript || '';
        }
        setInput(transcript.trimStart());
      };
      rec.onerror = () => setIsListening(false);
      rec.onend = () => setIsListening(false);
      recognitionRef.current = rec;
      rec.start();
      setIsListening(true);
    } catch {
      setIsListening(false);
    }
  };

  const handleFilesSelected = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setUploadError(null);

    const incoming = Array.from(fileList);
    if (attachments.length + incoming.length > MAX_AI_ATTACHMENTS) {
      setUploadError(`Maximum ${MAX_AI_ATTACHMENTS} attachments allowed per message.`);
      return;
    }

    const accepted: AiAttachment[] = [];
    for (const file of incoming) {
      const lowerName = file.name.toLowerCase();
      const inferredMime = lowerName.endsWith('.md')
        ? 'text/markdown'
        : lowerName.endsWith('.txt')
          ? 'text/plain'
          : lowerName.endsWith('.csv')
            ? 'text/csv'
            : lowerName.endsWith('.json')
              ? 'application/json'
              : '';
      const mime = (file.type || inferredMime).toLowerCase();
      if (!ALLOWED_AI_MIME_TYPES.has(mime)) {
        setUploadError(
          `"${file.name}" has unsupported format. Allowed: PNG, JPEG, WEBP, GIF, PDF, TXT, MD, CSV, JSON.`,
        );
        continue;
      }
      if (file.size > MAX_AI_FILE_BYTES) {
        setUploadError(`"${file.name}" exceeds the 4 MB size limit.`);
        continue;
      }
      try {
        const base64Data = await readFileAsBase64(file);
        const previewUrl = mime.startsWith('image/') ? URL.createObjectURL(file) : undefined;
        accepted.push({
          id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          name: file.name,
          mimeType: mime,
          size: file.size,
          base64Data,
          previewUrl,
        });
      } catch {
        setUploadError(`Failed to read "${file.name}".`);
      }
    }

    if (accepted.length > 0) {
      setAttachments((prev) => [...prev, ...accepted]);
    }
  };

  const removeAttachment = (attId: string) => {
    setAttachments((prev) => {
      const target = prev.find((a) => a.id === attId);
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((a) => a.id !== attId);
    });
  };

  const updateConversationMessages = useCallback(
    (convId: string, updater: (msgs: AiMessage[]) => AiMessage[], newTitle?: string) => {
      setConversations((prev) =>
        prev.map((c) => {
          if (c.id !== convId) return c;
          const nextMsgs = updater(c.messages);
          return {
            ...c,
            title: newTitle ?? c.title,
            updatedAt: Date.now(),
            messages: nextMsgs,
          };
        }),
      );
    },
    [],
  );

  const sendMessage = async (
    overrideText?: string,
    options?: { skipUserAppend?: boolean; regenerateTargetId?: string },
  ) => {
    if (isStreaming || !activeConversation) return;

    const rawText = (overrideText !== undefined ? overrideText : input).trim();
    const pendingAttachments = options?.skipUserAppend ? [] : [...attachments];

    if (!rawText && pendingAttachments.length === 0) return;

    const convId = activeConversation.id;
    const isFirstUserTurn = !activeConversation.messages.some((m) => m.role === 'user');
    const derivedTitle = isFirstUserTurn
      ? (rawText || pendingAttachments[0]?.name || 'Study Session').slice(0, 42)
      : undefined;

    const modelMsgId = `m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    let historySource = activeConversation.messages;

    if (options?.regenerateTargetId) {
      const targetIdx = historySource.findIndex((m) => m.id === options.regenerateTargetId);
      if (targetIdx > 0) {
        historySource = historySource.slice(0, targetIdx);
      }
    }

    const apiHistorySource = options?.regenerateTargetId
      ? (() => {
          const lastUserIdx = historySource.map((m) => m.role).lastIndexOf('user');
          return lastUserIdx >= 0 ? historySource.slice(0, lastUserIdx) : historySource;
        })()
      : historySource;

    const historyPayload = apiHistorySource
      .filter((m) => !m.id.startsWith('welcome-') && !m.error && m.text.trim().length > 0)
      .slice(-12)
      .map((m) => ({ role: m.role, text: m.text }));

    if (!options?.skipUserAppend) {
      const userMsg: AiMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        createdAt: Date.now(),
        text: rawText || `Analyzed attached file(s): ${pendingAttachments.map((a) => a.name).join(', ')}`,
        attachments: pendingAttachments.map((a) => ({
          id: a.id,
          name: a.name,
          mimeType: a.mimeType,
          size: a.size,
        })),
      };
      pendingAttachments.forEach((a) => {
        if (a.previewUrl) URL.revokeObjectURL(a.previewUrl);
      });
      updateConversationMessages(
        convId,
        (msgs) => [
          ...msgs,
          userMsg,
          { id: modelMsgId, role: 'model', createdAt: Date.now(), text: '' },
        ],
        derivedTitle,
      );
      setInput('');
      setAttachments([]);
      setUploadError(null);
    } else {
      updateConversationMessages(convId, () => [
        ...historySource,
        { id: modelMsgId, role: 'model', createdAt: Date.now(), text: '' },
      ]);
    }

    setIsStreaming(true);
    const controller = new AbortController();
    abortRef.current = controller;

    let accumulated = '';
    try {
      const response = await fetch('/api/ai/chat/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          message: rawText,
          history: historyPayload,
          attachments: pendingAttachments.map((a) => ({
            name: a.name,
            mimeType: a.mimeType,
            base64Data: a.base64Data,
          })),
          personalization: prefs,
          activePath: location.pathname,
        }),
      });

      const contentType = response.headers.get('content-type') || '';
      if (!response.ok || !contentType.includes('text/event-stream')) {
        const errPayload = await response.json().catch(() => ({}));
        if (errPayload?.error === 'AI_KEY_MISSING') {
          setAiStatus((prev) => ({ ...prev, configured: false }));
        }
        const errText =
          errPayload?.message ||
          `Unable to reach HUMAN MAP AI (${response.status}). Please verify configuration in Settings > Secrets or retry.`;
        updateConversationMessages(convId, (msgs) =>
          msgs.map((m) => (m.id === modelMsgId ? { ...m, text: errText, error: true } : m)),
        );
        return;
      }

      if (!response.body) {
        throw new Error('Streaming response body unavailable.');
      }

      setAiStatus((prev) => ({ ...prev, configured: true }));
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      let receivedErrorEvent = false;
      const processSseFrame = (frame: string) => {
        const dataLines = frame
          .split('\n')
          .filter((ln) => ln.startsWith('data:'))
          .map((ln) => ln.slice(5).trimStart());
        if (dataLines.length === 0) return;
        const jsonStr = dataLines.join('\n').trim();
        if (!jsonStr) return;

        try {
          const evt = JSON.parse(jsonStr);
          if (evt.type === 'delta' && typeof evt.text === 'string') {
            accumulated += evt.text;
            updateConversationMessages(convId, (msgs) =>
              msgs.map((m) => (m.id === modelMsgId ? { ...m, text: accumulated } : m)),
            );
          } else if (evt.type === 'error') {
            receivedErrorEvent = true;
            updateConversationMessages(convId, (msgs) =>
              msgs.map((m) =>
                m.id === modelMsgId
                  ? {
                      ...m,
                      text: accumulated
                        ? `${accumulated}\n\n> **Interrupted:** ${evt.message || 'Stream error occurred.'}`
                        : evt.message || 'AI stream error occurred.',
                      error: !accumulated,
                    }
                  : m,
              ),
            );
          }
        } catch {
          // Skip partial malformed JSON event
        }
      };

      while (true) {
        const { done, value } = await reader.read();
        if (done) {
          const tail = decoder.decode();
          if (tail) {
            buffer = (buffer + tail).replace(/\r\n/g, '\n');
          }
          break;
        }
        buffer = (buffer + decoder.decode(value, { stream: true })).replace(/\r\n/g, '\n');

        const frames = buffer.split('\n\n');
        buffer = frames.pop() || '';
        frames.forEach(processSseFrame);
      }

      if (buffer.trim()) {
        processSseFrame(buffer);
      }

      if (!accumulated && !receivedErrorEvent) {
        updateConversationMessages(convId, (msgs) =>
          msgs.map((m) =>
            m.id === modelMsgId
              ? {
                  ...m,
                  text: 'No response was received from HUMAN MAP AI. Please retry.',
                  error: true,
                }
              : m,
          ),
        );
      }
    } catch (err: any) {
      if (err?.name === 'AbortError') {
        updateConversationMessages(convId, (msgs) =>
          msgs.map((m) =>
            m.id === modelMsgId
              ? {
                  ...m,
                  text: accumulated || '*Generation stopped by user.*',
                  stopped: true,
                }
              : m,
          ),
        );
      } else {
        updateConversationMessages(convId, (msgs) =>
          msgs.map((m) =>
            m.id === modelMsgId
              ? {
                  ...m,
                  text: 'Network connection interrupted while contacting HUMAN MAP AI. Please retry.',
                  error: true,
                }
              : m,
          ),
        );
      }
    } finally {
      setIsStreaming(false);
      abortRef.current = null;
    }
  };

  const handleStopStreaming = () => {
    abortRef.current?.abort();
  };

  const handleRegenerate = (modelMsgId: string) => {
    if (!activeConversation || isStreaming) return;
    const idx = activeConversation.messages.findIndex((m) => m.id === modelMsgId);
    if (idx <= 0) return;
    const prevUser = [...activeConversation.messages.slice(0, idx)]
      .reverse()
      .find((m) => m.role === 'user');
    if (!prevUser) return;
    sendMessage(prevUser.text, { skipUserAppend: true, regenerateTargetId: modelMsgId });
  };

  const handleNewConversation = () => {
    stopSpeech();
    const created = createNewConversation(prefs.userName);
    setConversations((prev) => [created, ...prev]);
    setActiveConvId(created.id);
    setPanelTab('chat');
  };

  const handleDeleteConversation = (convId: string) => {
    if (convId === activeConvId) {
      stopSpeech();
    }
    setConversations((prev) => {
      const next = prev.filter((c) => c.id !== convId);
      if (next.length === 0) {
        const fresh = createNewConversation(prefs.userName);
        setActiveConvId(fresh.id);
        return [fresh];
      }
      if (activeConvId === convId) {
        setActiveConvId(next[0].id);
      }
      return next;
    });
  };

  const handleClearAllConversations = () => {
    stopSpeech();
    const fresh = createNewConversation(prefs.userName);
    setConversations([fresh]);
    setActiveConvId(fresh.id);
    try {
      localStorage.removeItem(HISTORY_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const handleCopyMessage = async (msg: AiMessage) => {
    try {
      await navigator.clipboard.writeText(msg.text);
      setCopiedMsgId(msg.id);
      if (copyTimerRef.current !== null) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopiedMsgId(null), 1600);
    } catch {
      // Clipboard blocked
    }
  };

  const handleFeedback = (msgId: string, val: 'up' | 'down') => {
    if (!activeConversation) return;
    updateConversationMessages(activeConversation.id, (msgs) =>
      msgs.map((m) =>
        m.id === msgId ? { ...m, feedback: m.feedback === val ? null : val } : m,
      ),
    );
  };

  const handleChatMouseUp = () => {
    const sel = window.getSelection();
    const selectedText = sel?.toString().trim() || '';
    if (!selectedText || selectedText.length < 3 || !chatBodyRef.current) {
      setSelectionCopy(null);
      return;
    }
    if (sel && sel.rangeCount > 0) {
      const rect = sel.getRangeAt(0).getBoundingClientRect();
      const containerRect = chatBodyRef.current.getBoundingClientRect();
      if (rect.width > 0) {
        const scrollTop = chatBodyRef.current.scrollTop;
        setSelectionCopy({
          text: selectedText,
          x: Math.min(Math.max(rect.left - containerRect.left + rect.width / 2, 60), containerRect.width - 70),
          y: Math.max(rect.top - containerRect.top + scrollTop - 34, scrollTop + 8),
        });
      }
    }
  };

  const copySelectedText = async () => {
    if (!selectionCopy) return;
    try {
      await navigator.clipboard.writeText(selectionCopy.text);
      setSelectionCopiedToast(true);
      if (selCopyTimerRef.current !== null) clearTimeout(selCopyTimerRef.current);
      selCopyTimerRef.current = window.setTimeout(() => {
        setSelectionCopiedToast(false);
        setSelectionCopy(null);
      }, 1200);
    } catch {
      setSelectionCopy(null);
    }
  };

  const filteredConversations = useMemo(() => {
    const q = historyQuery.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.messages.some((m) => m.text.toLowerCase().includes(q)),
    );
  }, [conversations, historyQuery]);

  return (
    <div
      role="dialog"
      aria-label="HUMAN MAP AI Assistant"
      onKeyDown={(e) => {
        if (e.key === 'Escape') onMinimize();
      }}
      onDragOver={(e) => {
        e.preventDefault();
        setDragActive(true);
      }}
      onDragLeave={(e) => {
        if (e.currentTarget === e.target) setDragActive(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setDragActive(false);
        handleFilesSelected(e.dataTransfer.files);
      }}
      className={`fixed inset-0 sm:inset-auto sm:bottom-24 sm:right-5 z-50 flex flex-col overflow-hidden bg-[#11030b]/95 backdrop-blur-2xl border-0 sm:border sm:border-[#FF1744]/35 sm:rounded-3xl shadow-[0_24px_80px_rgba(0,0,0,0.84),0_0_36px_rgba(255,23,68,0.22)] text-[#F8EDFF] h-[100dvh] sm:h-[min(82vh,720px)] pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] sm:pt-0 sm:pb-0 transition-[width] duration-200 ${
        expanded ? 'sm:w-[min(92vw,700px)]' : 'sm:w-[460px]'
      }`}
      style={{ animation: 'hmDrawerIn 0.24s cubic-bezier(0.16, 1, 0.3, 1)' }}
    >
      {/* Top Holographic Header */}
      <div className="px-4 py-3 border-b border-[#FF1744]/25 bg-gradient-to-r from-[#14040c] via-[#260615] to-[#14040c] flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="relative w-9 h-9 rounded-xl flex items-center justify-center shrink-0 overflow-hidden border border-[#FF1744]/45 bg-gradient-to-br from-[#FF1744]/25 via-[#FF2D95]/20 to-[#8B0000]/25">
            <div
              className="w-4 h-4 rounded-full blur-[2px] opacity-80"
              style={{ backgroundColor: accentColor }}
            />
            <Sparkles className="w-4 h-4 text-[#FF85A1] absolute" />
            <span
              className={`absolute bottom-0.5 right-0.5 w-2 h-2 rounded-full ring-2 ring-[#14040c] ${
                aiStatus.configured ? 'bg-emerald-400' : 'bg-amber-400'
              }`}
              title={aiStatus.configured ? 'Live AI Ready' : 'API Key Required in Settings > Secrets'}
            />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h3 className="font-display text-sm font-semibold text-white truncate">AI Assistant</h3>
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${
                  aiStatus.configured
                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                    : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                }`}
              >
                {aiStatus.configured ? 'Online' : 'Setup Needed'}
              </span>
            </div>
            <p className="text-[11px] text-[#C8AECB] truncate">
              {prefs.studyDepth === 'mbbs' ? 'MBBS Clinical Mode' : 'Student Tutor'} · {prefs.language}
            </p>
          </div>
        </div>

        {/* Header Actions */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={handleNewConversation}
            title="New Conversation"
            aria-label="New Conversation"
            className="w-9 h-9 sm:w-8 sm:h-8 inline-flex items-center justify-center rounded-lg text-slate-300 hover:text-white hover:bg-[#FF1744]/15 transition-colors"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setPanelTab((t) => (t === 'history' ? 'chat' : 'history'))}
            title="Conversation History"
            aria-label="Conversation History"
            className={`w-9 h-9 sm:w-8 sm:h-8 inline-flex items-center justify-center rounded-lg transition-colors ${
              panelTab === 'history'
                ? 'bg-[#FF1744]/20 text-[#FF85A1]'
                : 'text-slate-300 hover:text-white hover:bg-[#FF1744]/15'
            }`}
          >
            <History className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setPanelTab((t) => (t === 'settings' ? 'chat' : 'settings'))}
            title="Personalization & Preferences"
            aria-label="Personalization & Preferences"
            className={`w-9 h-9 sm:w-8 sm:h-8 inline-flex items-center justify-center rounded-lg transition-colors ${
              panelTab === 'settings'
                ? 'bg-[#FF1744]/20 text-[#FF85A1]'
                : 'text-slate-300 hover:text-white hover:bg-[#FF1744]/15'
            }`}
          >
            <Settings2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            title={expanded ? 'Compact width' : 'Expand width'}
            aria-label={expanded ? 'Compact width' : 'Expand width'}
            className="hidden sm:inline-flex w-8 h-8 items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-[#FF1744]/15 transition-colors"
          >
            {expanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={onMinimize}
            title="Minimize assistant"
            aria-label="Minimize assistant"
            className="w-9 h-9 sm:w-8 sm:h-8 inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-[#FF1744]/15 transition-colors"
          >
            <Minus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onClose}
            title="Close assistant"
            aria-label="Close assistant"
            className="w-9 h-9 sm:w-8 sm:h-8 inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-300 hover:bg-[#FF1744]/15 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Live Setup Notice Banner if Gemini Key missing */}
      {!aiStatus.configured && (
        <div className="px-4 py-2 bg-amber-500/10 border-b border-amber-500/25 text-[11px] text-amber-200 flex items-center justify-between gap-2 shrink-0">
          <span>
            Live AI requires <code className="font-mono text-amber-100">GEMINI_API_KEY</code> in{' '}
            <strong>Settings &gt; Secrets</strong>.
          </span>
        </div>
      )}

      {/* Drag & Drop Overlay */}
      {dragActive && (
        <div className="absolute inset-0 z-40 bg-[#260615]/85 backdrop-blur-sm border-2 border-dashed border-[#FF1744] flex flex-col items-center justify-center gap-2 pointer-events-none">
          <Upload className="w-8 h-8 text-[#FF85A1] animate-bounce" />
          <p className="text-sm font-medium text-white">Drop images, PDF, or study notes here</p>
          <p className="text-xs text-[#FF85A1]">Up to 3 files · 4 MB each</p>
        </div>
      )}

      {/* PANEL 1: CONVERSATION HISTORY */}
      {panelTab === 'history' && (
        <div className="flex-1 flex flex-col overflow-hidden bg-[#0c0208]">
          <div className="p-3.5 border-b border-slate-800/90 space-y-2.5">
            <div className="flex items-center justify-between">
              <h4 className="font-display text-xs font-semibold uppercase tracking-wider text-slate-300">
                Conversation History ({conversations.length})
              </h4>
              <button
                type="button"
                onClick={handleClearAllConversations}
                className="text-[11px] text-rose-300 hover:text-rose-200 flex items-center gap-1 px-2 py-1 rounded hover:bg-rose-500/10"
              >
                <Trash2 className="w-3 h-3" />
                Clear all
              </button>
            </div>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={historyQuery}
                onChange={(e) => setHistoryQuery(e.target.value)}
                placeholder="Search past topics or organs..."
                className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-[#18050f] border border-[#FF1744]/20 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#FF1744]"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {filteredConversations.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-8">No matching conversations found.</p>
            ) : (
              filteredConversations.map((conv) => {
                const isActive = conv.id === activeConversation?.id;
                const isEditing = editingConvId === conv.id;
                return (
                  <div
                    key={conv.id}
                    className={`rounded-xl border p-2.5 transition-colors ${
                      isActive
                        ? 'bg-[#FF1744]/15 border-[#FF1744]/45'
                        : 'bg-[#18050f]/80 border-[#FF1744]/15 hover:border-[#FF1744]/35'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      {isEditing ? (
                        <form
                          className="flex-1 flex items-center gap-1"
                          onSubmit={(e) => {
                            e.preventDefault();
                            const trimmed = editingTitle.trim();
                            if (trimmed) {
                              setConversations((prev) =>
                                prev.map((c) => (c.id === conv.id ? { ...c, title: trimmed } : c)),
                              );
                            }
                            setEditingConvId(null);
                          }}
                        >
                          <input
                            type="text"
                            value={editingTitle}
                            onChange={(e) => setEditingTitle(e.target.value)}
                            autoFocus
                            className="flex-1 px-2 py-1 rounded bg-[#0c0208] border border-[#FF1744] text-xs text-white focus:outline-none"
                          />
                          <button
                            type="submit"
                            className="p-1 text-emerald-300 hover:bg-[#260615] rounded"
                            aria-label="Save title"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                        </form>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            if (conv.id !== activeConvId) stopSpeech();
                            setActiveConvId(conv.id);
                            setPanelTab('chat');
                          }}
                          className="flex-1 text-left min-w-0"
                        >
                          <p className="text-xs font-medium text-white truncate">{conv.title}</p>
                          <p className="text-[10px] text-slate-400 mt-0.5">
                            {conv.messages.length} messages ·{' '}
                            {new Date(conv.updatedAt).toLocaleDateString()}
                          </p>
                        </button>
                      )}
                      {!isEditing && (
                        <div className="flex items-center gap-0.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingConvId(conv.id);
                              setEditingTitle(conv.title);
                            }}
                            aria-label="Rename conversation"
                            className="p-1 text-slate-400 hover:text-[#FF85A1] rounded hover:bg-[#260615]"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteConversation(conv.id)}
                            aria-label="Delete conversation"
                            className="p-1 text-slate-400 hover:text-rose-300 rounded hover:bg-[#260615]"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* PANEL 2: PERSONALIZATION SETTINGS */}
      {panelTab === 'settings' && (
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#0c0208] text-xs">
          <div className="flex items-center justify-between">
            <h4 className="font-display text-xs font-semibold uppercase tracking-wider text-slate-300">
              Assistant Personalization
            </h4>
            <button
              type="button"
              onClick={() => setPanelTab('chat')}
              className="px-2.5 py-1 rounded-lg bg-[#FF1744]/20 text-[#FF85A1] hover:bg-[#FF1744]/30 font-medium"
            >
              Done
            </button>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="ai-pref-name" className="block text-[11px] font-medium text-slate-300">
              Your Name
            </label>
            <input
              id="ai-pref-name"
              type="text"
              value={prefs.userName}
              onChange={(e) => setPrefs((p) => ({ ...p, userName: e.target.value.slice(0, 40) }))}
              placeholder="Optional (e.g., Alex)"
              className="w-full px-3 py-2 rounded-lg bg-[#18050f] border border-[#FF1744]/20 text-white focus:outline-none focus:border-[#FF1744]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="ai-pref-language" className="block text-[11px] font-medium text-slate-300">
                Response Language
              </label>
              <select
                id="ai-pref-language"
                value={prefs.language}
                onChange={(e) => setPrefs((p) => ({ ...p, language: e.target.value }))}
                className="w-full px-2.5 py-2 rounded-lg bg-[#18050f] border border-[#FF1744]/20 text-white focus:outline-none focus:border-[#FF1744]"
              >
                <option value="English">English</option>
                <option value="Spanish">Spanish</option>
                <option value="French">French</option>
                <option value="German">German</option>
                <option value="Hindi">Hindi</option>
                <option value="Portuguese">Portuguese</option>
                <option value="Arabic">Arabic</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="ai-pref-depth" className="block text-[11px] font-medium text-slate-300">
                Study Depth
              </label>
              <select
                id="ai-pref-depth"
                value={prefs.studyDepth}
                onChange={(e) =>
                  setPrefs((p) => ({
                    ...p,
                    studyDepth: e.target.value === 'mbbs' ? 'mbbs' : 'standard',
                  }))
                }
                className="w-full px-2.5 py-2 rounded-lg bg-[#18050f] border border-[#FF1744]/20 text-white focus:outline-none focus:border-[#FF1744]"
              >
                <option value="standard">Standard Student</option>
                <option value="mbbs">MBBS / Clinical Depth</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="block text-[11px] font-medium text-slate-300">Answer Length</span>
            <div className="grid grid-cols-3 gap-2">
              {(['concise', 'balanced', 'comprehensive'] as const).map((len) => (
                <button
                  key={len}
                  type="button"
                  onClick={() => setPrefs((p) => ({ ...p, answerLength: len }))}
                  className={`py-2 px-2 rounded-lg border capitalize font-medium transition-colors ${
                    prefs.answerLength === len
                      ? 'bg-[#FF1744]/20 border-[#FF1744] text-[#FF85A1]'
                      : 'bg-[#18050f] border-[#FF1744]/15 text-slate-300 hover:border-[#FF1744]/35'
                  }`}
                >
                  {len}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="ai-pref-instructions" className="block text-[11px] font-medium text-slate-300">
              Custom Study Focus Instructions
            </label>
            <textarea
              id="ai-pref-instructions"
              rows={3}
              value={prefs.customInstructions}
              onChange={(e) =>
                setPrefs((p) => ({ ...p, customInstructions: e.target.value.slice(0, 300) }))
              }
              placeholder="e.g., Emphasize memory mnemonics, clinical vignettes, or physiological formulas..."
              className="w-full px-3 py-2 rounded-lg bg-[#18050f] border border-[#FF1744]/20 text-white placeholder:text-slate-500 focus:outline-none focus:border-[#FF1744] resize-none"
            />
          </div>

          <div className="pt-2 border-t border-[#FF1744]/15 flex items-center justify-between gap-3">
            <div>
              <p className="font-medium text-slate-200">Save chat history locally</p>
              <p className="text-[11px] text-slate-400">
                Keep study conversations on this device between visits.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={prefs.saveHistoryLocally}
              onClick={() =>
                setPrefs((p) => ({ ...p, saveHistoryLocally: !p.saveHistoryLocally }))
              }
              className={`w-10 h-5 rounded-full transition-colors p-0.5 shrink-0 ${
                prefs.saveHistoryLocally ? 'bg-[#FF1744]' : 'bg-slate-700'
              }`}
            >
              <span
                className={`block w-4 h-4 rounded-full bg-white transition-transform ${
                  prefs.saveHistoryLocally ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>
      )}

      {/* PANEL 3: ACTIVE CONVERSATION STREAM */}
      {panelTab === 'chat' && (
        <>
          {/* Current Page Context Indicator */}
          <div className="px-3.5 py-1.5 border-b border-[#FF1744]/15 bg-[#0e0309]/80 text-[10.5px] text-[#C8AECB] flex items-center justify-between gap-2 shrink-0">
            <span className="truncate">{describePageContext(location.pathname)}</span>
            {speakingMsgId && (
              <button
                type="button"
                onClick={stopSpeech}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#FF1744]/20 text-[#FF85A1] hover:bg-[#FF1744]/30 shrink-0"
              >
                <VolumeX className="w-3 h-3" />
                Stop Voice
              </button>
            )}
          </div>

          {/* Messages Area */}
          <div
            ref={chatBodyRef}
            onMouseUp={handleChatMouseUp}
            onScroll={() => {
              if (selectionCopy) setSelectionCopy(null);
            }}
            className="relative flex-1 overflow-y-auto p-4 space-y-4"
          >
            {/* Text selection quick copy helper */}
            {selectionCopy && (
              <button
                type="button"
                onClick={copySelectedText}
                style={{ left: selectionCopy.x, top: selectionCopy.y, transform: 'translateX(-50%)' }}
                className="absolute z-30 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#14040c] border border-[#FF1744]/50 shadow-xl text-[11px] font-medium text-[#FF85A1] hover:bg-[#260615]"
              >
                {selectionCopiedToast ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-400" />
                    Copied selection
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" />
                    Copy selection
                  </>
                )}
              </button>
            )}

            {activeConversation?.messages.map((msg, msgIdx) => {
              const isUser = msg.role === 'user';
              const isLastModel =
                !isUser && msgIdx === (activeConversation?.messages.length || 0) - 1;
              const isCurrentlyStreamingThis = isStreaming && isLastModel;

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[92%] rounded-2xl px-3.5 py-2.5 ${
                      isUser
                        ? 'bg-gradient-to-br from-[#FF1744] to-[#E50936] text-white font-medium shadow-[0_6px_18px_rgba(255,23,68,0.35)]'
                        : msg.error
                          ? 'bg-rose-950/50 border border-rose-500/40 text-rose-100'
                          : 'bg-[#1a0510]/90 border border-[#FF1744]/15 text-slate-100'
                    }`}
                  >
                    {/* User attachment chips */}
                    {msg.attachments && msg.attachments.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mb-2">
                        {msg.attachments.map((att) => (
                          <div
                            key={att.id}
                            className={`flex items-center gap-1.5 px-2 py-1 rounded-lg text-[10px] border ${
                              isUser
                                ? 'bg-black/25 border-white/25 text-white'
                                : 'bg-[#260615] border-[#FF1744]/25 text-slate-200'
                            }`}
                          >
                            {att.mimeType.startsWith('image/') ? (
                              <ImageIcon className="w-3 h-3 shrink-0" />
                            ) : (
                              <FileText className="w-3 h-3 shrink-0" />
                            )}
                            <span className="truncate max-w-[140px]">{att.name}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {isUser ? (
                      <p className="text-xs whitespace-pre-wrap leading-relaxed">{msg.text}</p>
                    ) : msg.text ? (
                      <div className="space-y-1">
                        <AiMessageRenderer
                          text={msg.text}
                          onNavigate={() => setAiOpen(false)}
                          activeSpeechParagraphIdx={
                            speakingMsgId === msg.id ? activeParagraphIdx : null
                          }
                        />
                        {isCurrentlyStreamingThis && (
                          <span className="inline-block w-2 h-3.5 bg-[#FF1744] animate-pulse align-middle ml-0.5 rounded-sm" />
                        )}
                      </div>
                    ) : isCurrentlyStreamingThis ? (
                      <div className="flex items-center gap-2 text-xs text-slate-300 py-0.5">
                        <span className="w-2 h-2 rounded-full bg-[#FF1744] animate-ping" />
                        <span>Synthesizing clinical answer...</span>
                      </div>
                    ) : (
                      <p className="text-xs text-rose-200 leading-relaxed">
                        No response was received from HUMAN MAP AI. Click Retry below.
                      </p>
                    )}
                  </div>

                  {/* Per-Message Action Bar (Model responses) */}
                  {!isUser && !isCurrentlyStreamingThis && (
                    <div className="mt-1.5 flex flex-wrap items-center gap-1 px-1 text-[10.5px] text-slate-400">
                      <button
                        type="button"
                        onClick={() => handleCopyMessage(msg)}
                        className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-[#260615] hover:text-slate-200 transition-colors"
                        title="Copy full response"
                      >
                        {copiedMsgId === msg.id ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-400" />
                            <span className="text-emerald-300">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>

                      {ttsSupported && (
                        <button
                          type="button"
                          onClick={() => speakMessage(msg)}
                          className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-[#260615] transition-colors ${
                            speakingMsgId === msg.id
                              ? 'text-[#FF85A1] bg-[#FF1744]/15'
                              : 'hover:text-slate-200'
                          }`}
                          title="Read aloud"
                        >
                          {speakingMsgId === msg.id ? (
                            ttsPaused ? (
                              <>
                                <Play className="w-3 h-3" />
                                <span>Resume</span>
                              </>
                            ) : (
                              <>
                                <Pause className="w-3 h-3" />
                                <span>Pause</span>
                              </>
                            )
                          ) : (
                            <>
                              <Volume2 className="w-3 h-3" />
                              <span>Listen</span>
                            </>
                          )}
                        </button>
                      )}

                      {!msg.id.startsWith('welcome-') && (
                        <button
                          type="button"
                          onClick={() => handleRegenerate(msg.id)}
                          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-[#260615] hover:text-slate-200 transition-colors"
                          title={msg.error ? 'Retry' : 'Regenerate response'}
                        >
                          <RefreshCw className="w-3 h-3" />
                          <span>{msg.error ? 'Retry' : 'Regenerate'}</span>
                        </button>
                      )}

                      {!msg.id.startsWith('welcome-') && !msg.error && (
                        <div className="flex items-center gap-0.5 ml-1">
                          <button
                            type="button"
                            onClick={() => handleFeedback(msg.id, 'up')}
                            aria-label="Helpful"
                            className={`p-1 rounded hover:bg-[#260615] ${
                              msg.feedback === 'up' ? 'text-emerald-400' : 'text-slate-500 hover:text-slate-300'
                            }`}
                          >
                            <ThumbsUp className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleFeedback(msg.id, 'down')}
                            aria-label="Needs improvement"
                            className={`p-1 rounded hover:bg-[#260615] ${
                              msg.feedback === 'down' ? 'text-rose-400' : 'text-slate-500 hover:text-slate-300'
                            }`}
                          >
                            <ThumbsDown className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
            <div ref={scrollEndRef} />
          </div>

          {/* Contextual Prompt Chips */}
          <div className="px-3 py-2 border-t border-[#FF1744]/15 bg-[#0e0309]/80 overflow-x-auto hm-no-scrollbar flex items-center gap-1.5 shrink-0">
            {contextualPrompts.map((q) => (
              <button
                key={q}
                type="button"
                disabled={isStreaming}
                onClick={() => sendMessage(q)}
                className="min-h-[34px] px-3 py-1.5 rounded-xl bg-[#1a0510] border border-[#FF1744]/20 text-slate-200 text-[11px] whitespace-nowrap shrink-0 hover:border-[#FF1744]/65 hover:text-white disabled:opacity-40 transition-colors"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Attachment Previews & Validation Banner */}
          {(attachments.length > 0 || uploadError) && (
            <div className="px-3 py-2 border-t border-[#FF1744]/15 bg-[#14040c] space-y-1.5 shrink-0">
              {uploadError && <p className="text-[11px] text-rose-300">{uploadError}</p>}
              {attachments.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {attachments.map((att) => (
                    <div
                      key={att.id}
                      className="flex items-center gap-2 px-2 py-1 rounded-lg bg-[#1d0512] border border-[#FF1744]/25 text-[11px]"
                    >
                      {att.previewUrl ? (
                        <img
                          src={att.previewUrl}
                          alt={att.name}
                          className="w-6 h-6 rounded object-cover"
                        />
                      ) : (
                        <FileText className="w-4 h-4 text-[#FF85A1]" />
                      )}
                      <div className="max-w-[130px]">
                        <p className="truncate text-slate-200">{att.name}</p>
                        <p className="text-[9.5px] text-slate-400">{formatBytes(att.size)}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeAttachment(att.id)}
                        aria-label={`Remove ${att.name}`}
                        className="p-0.5 text-slate-400 hover:text-rose-300"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Composer Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-3 border-t border-[#FF1744]/20 bg-[#0d0208] shrink-0"
          >
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/png,image/jpeg,image/webp,image/gif,application/pdf,text/plain,text/markdown,text/csv,application/json"
              onChange={(e) => {
                handleFilesSelected(e.target.files);
                e.target.value = '';
              }}
              className="hidden"
            />
            <div className="flex items-end gap-2">
              <button
                type="button"
                disabled={isStreaming}
                onClick={() => fileInputRef.current?.click()}
                title="Attach images, PDF, or text notes"
                aria-label="Attach files"
                className="w-10 h-10 inline-flex items-center justify-center rounded-xl bg-[#18050f] border border-[#FF1744]/20 text-slate-300 hover:text-[#FF85A1] hover:border-[#FF1744]/55 disabled:opacity-40 shrink-0 transition-colors"
              >
                <Paperclip className="w-4 h-4" />
              </button>

              {speechSupported && (
                <button
                  type="button"
                  disabled={isStreaming}
                  onClick={toggleVoiceInput}
                  title={isListening ? 'Stop listening' : 'Voice input'}
                  aria-label={isListening ? 'Stop voice input' : 'Start voice input'}
                  className={`w-10 h-10 inline-flex items-center justify-center rounded-xl border shrink-0 transition-colors ${
                    isListening
                      ? 'bg-rose-500/20 border-rose-400 text-rose-300 animate-pulse'
                      : 'bg-[#18050f] border-[#FF1744]/20 text-slate-300 hover:text-[#FF85A1] hover:border-[#FF1744]/55'
                  }`}
                >
                  {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                </button>
              )}

              <textarea
                ref={textareaRef}
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage();
                  }
                }}
                placeholder={
                  isListening
                    ? 'Listening... speak your medical question'
                    : 'Ask anything about anatomy, organs, or upload files...'
                }
                className="flex-1 min-h-[40px] px-3 py-2 rounded-xl bg-[#18050f] border border-[#FF1744]/20 text-sm sm:text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#FF1744] resize-none max-h-28 leading-relaxed"
              />

              {isStreaming ? (
                <button
                  type="button"
                  onClick={handleStopStreaming}
                  title="Stop generating"
                  aria-label="Stop generating"
                  className="w-10 h-10 inline-flex items-center justify-center rounded-xl bg-rose-500/20 border border-rose-400/60 text-rose-200 hover:bg-rose-500/30 shrink-0 transition-colors"
                >
                  <Square className="w-4 h-4 fill-current" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={!input.trim() && attachments.length === 0}
                  title="Send message (Enter)"
                  aria-label="Send message"
                  className="w-10 h-10 inline-flex items-center justify-center rounded-xl text-slate-950 disabled:opacity-40 transition-transform active:scale-95 shrink-0"
                  style={{ backgroundColor: accentColor }}
                >
                  <Send className="w-4 h-4" />
                </button>
              )}
            </div>
          </form>
        </>
      )}
    </div>
  );
};
