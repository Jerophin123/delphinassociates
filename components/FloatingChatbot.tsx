"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight, Mail, MessageSquare, Phone, Send, X } from "lucide-react";
import { chatbotKnowledge } from "@/data/chatbotKnowledge";
import { useHPOE } from "./HPOE";
import { company } from "@/data/site";

type Message = {
  id: string;
  sender: "bot" | "user";
  text?: string;
  options?: { label: string; value: string }[];
  isHtml?: boolean;
};

type FormData = {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
};

const getAnswerFromKnowledgeBase = (question: string) => {
  if (!question) return "I didn't quite catch that. Could you please rephrase your question?";
  
  // Clean and split query
  const cleanedQuery = question.toLowerCase().replace(/[^\w\s]/g, " ");
  const allWords = cleanedQuery.split(/\s+/).filter(w => w.length > 1);
  
  const stopwords = ["the", "this", "that", "those", "these", "they", "them", "from", "with", "about", "could", "would", "should", "can", "you", "tell", "want", "know", "please", "more", "info", "information", "details", "help", "give", "show", "what", "where", "when", "who", "how", "is", "are", "was", "were", "be", "been", "being", "in", "on", "at", "to", "for", "of", "with", "by", "an", "as", "do", "does", "did", "any"];
  const filteredWords = allWords.filter(w => !stopwords.includes(w));

  // Prefer filtered terms for matching
  const searchTerms = filteredWords.length > 0 ? filteredWords : allWords;

  let bestMatch: { item: any; score: number } = { item: null, score: 0 };

  chatbotKnowledge.forEach(item => {
    let score = 0;
    
    // 1. Exact Phrase Bonus (Multi-word matches in keywords)
    const phrases = item.keywords.filter(k => k.includes(" "));
    phrases.forEach(phrase => {
      if (cleanedQuery.includes(phrase)) {
        score += 25; // Massive bonus for phrase match
      }
    });

    // 2. Individual Term Matching
    item.keywords.forEach(keyword => {
      searchTerms.forEach(term => {
        if (term === keyword) {
          score += 10; // Exact word match
        } else if (term.length > 3 && keyword.length > 3) {
          if (term.includes(keyword) || keyword.includes(term)) {
            score += 3; // Substring match
          }
        }
      });
    });

    // 3. Proximity / Density Bonus (Multiple matches in the same item)
    const matches = searchTerms.filter(term => 
      item.keywords.some(k => k === term || (term.length > 3 && k.includes(term)))
    );
    if (matches.length > 1) {
      score += matches.length * 6; // High bonus for word groups
    }

    if (score > bestMatch.score) {
      bestMatch = { item, score };
    }
  });

  if (bestMatch.score >= 5) { // Minimum threshold
    return bestMatch.item.answer;
  }
  
  return "I'm not exactly sure about that specific detail, but I'm learning every day! Feel free to rephrase or ask about our <strong>services</strong>, <strong>projects</strong>, or <strong>team members</strong>. You can also select 'Back to Main Menu' to contact us directly.";
};


export default function FloatingChatbot() {
  const { tier, reducedMotion } = useHPOE();
  const [isOpen, setIsOpen] = useState(false);
  // Keeps the full-screen shell until the close animation finishes (see wrapper below)
  const [shellOpen, setShellOpen] = useState(false);
  if (isOpen && !shellOpen) setShellOpen(true);
  const [isMobile, setIsMobile] = useState(false);
  const isOpenRef = useRef(false);

  useEffect(() => {
    isOpenRef.current = isOpen;
  }, [isOpen]);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 640);
    handleResize(); // Initial check
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);
  const [showNotification, setShowNotification] = useState(false);
  const [hasUnread, setHasUnread] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      sender: "bot",
      text: "Hi! Welcome to Delphin Associates. How can we help you today?",
      options: [
        { label: "1. Our Services", value: "services" },
        { label: "2. Our Projects", value: "projects" },
        { label: "3. About Us", value: "about" },
        { label: "4. Contact Us", value: "contact" },
        { label: "5. Other Inquiries", value: "other" },
        { label: "6. Ask a Question", value: "ask_anything" },
        { label: "7. Exit Chat", value: "exit" },
      ],
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Form state
  const [formStep, setFormStep] = useState<
    "none" | "name" | "email" | "phone" | "subject" | "message" | "submitting" | "done" | "ask_anything_mode"
  >("none");
  const [formData, setFormData] = useState<FormData>({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (messages.length > 1) {
      const lastMessage = messages[messages.length - 1];
      // Only auto-scroll when the user sends a message
      if (lastMessage.sender === "user") {
        scrollToBottom();
      }
    }
  }, [messages]);

  useEffect(() => {
    if (tier === 'very-low') return;

    let timer: NodeJS.Timeout;
    let hideTimer: NodeJS.Timeout;
    let hasTriggered = false;

    const triggerNotification = (playSound = false) => {
      if (hasTriggered || isOpenRef.current) return;
      hasTriggered = true;
      
      setShowNotification(true);
      setHasUnread(true);
      
      if (playSound) {
        // Play notification sound now that we securely have a verified user interaction
        const audio = new Audio("/Notification.wav");
        audio.volume = 0.7; // slightly reduced volume
        const playPromise = audio.play();
        if (playPromise !== undefined) {
          playPromise.catch(() => {
            // Silently suppress the promise rejection to avoid console spam
          });
        }
      }

      // Auto-hide after 15 seconds
      hideTimer = setTimeout(() => {
        setShowNotification(false);
      }, 15000);
    };

    const handleInteraction = (e: Event) => {
      const target = e.target as HTMLElement;
      // Trigger if the clicked element or its parent is a button or a link
      const isButtonOrLink = target.closest('a') !== null || target.closest('button') !== null;
      
      if (isButtonOrLink) {
        // Clean up listeners
        window.removeEventListener('click', handleInteraction);
        window.removeEventListener('touchstart', handleInteraction);
        
        // Timer for 10 to 15 seconds random delay
        const delay = Math.floor(Math.random() * (15000 - 10000 + 1)) + 10000;
        
        timer = setTimeout(() => triggerNotification(true), delay);
      }
    };

    window.addEventListener('click', handleInteraction);
    window.addEventListener('touchstart', handleInteraction);

    return () => {
      clearTimeout(timer);
      clearTimeout(hideTimer);
      window.removeEventListener('click', handleInteraction);
      window.removeEventListener('touchstart', handleInteraction);
    };
  }, [tier]);

  const addMessage = (msg: Omit<Message, "id">) => {
    setMessages((prev) => [...prev, { ...msg, id: Date.now().toString() }]);
    
    // Play message sound effect (Strictly bypassed for very-low tier)
    if (tier !== 'very-low') {
      const soundFile = msg.sender === "user" ? "/send.mp3" : "/receive.mp3";
      const audio = new Audio(soundFile);
      audio.volume = 0.5;
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          // Silently catch autoplay restrictions
        });
      }
    }
  };

  const handleOptionClick = (value: string, label: string) => {
    // Remove options from the last message
    setMessages((prev) => {
      const newMessages = [...prev];
      const lastBotMsgIndex = newMessages.map((m) => m.sender).lastIndexOf("bot");
      if (lastBotMsgIndex !== -1) {
        newMessages[lastBotMsgIndex] = { ...newMessages[lastBotMsgIndex], options: undefined };
      }
      return newMessages;
    });

    addMessage({ sender: "user", text: label });

    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      if (formStep === "subject") {
        setFormData((prev) => ({ ...prev, subject: label }));
        setFormStep("message");
        addMessage({
          sender: "bot",
          text: "Great! Finally, please tell us how we can help you (your message/inquiry):",
        });
        return;
      }

      if (value === "contact") {
        setFormStep("name");
        addMessage({
          sender: "bot",
          text: "Great! Let's get your details so we can assist you better. What is your Full Name?",
        });
      } else if (value === "services") {
        addMessage({
          sender: "bot",
          text: `Here is a quick overview of our core services:
<ul class='list-disc pl-5 mt-2 space-y-1.5 mb-3'>
  <li><strong>Residential Construction:</strong> Premium flats, villas, and independent houses built to your exact needs.</li>
  <li><strong>Industrial & Commercial:</strong> Large-scale factories, office spaces, and commercial complexes (e.g., Ford Alliance).</li>
  <li><strong>Institutional Buildings:</strong> High-quality educational, healthcare, and public sector infrastructure.</li>
  <li><strong>Church Buildings:</strong> Specialized architectural design and execution for religious institutions.</li>
  <li><strong>Consultancy:</strong> Comprehensive, end-to-end building consultancy from soil testing to final handover.</li>
</ul>
<a href='/services' class='chat-link'>View all services in detail &rarr;</a>`,
          isHtml: true,
          options: [{ label: "Back to Main Menu", value: "menu" }],
        });
      } else if (value === "projects") {
        addMessage({
          sender: "bot",
          text: `We take immense pride in our diverse and successful portfolio. Here are some of our featured highlights:
<ul class='list-disc pl-5 mt-2 space-y-1.5 mb-3'>
  <li><strong>CSI Church Buildings:</strong> State-of-the-art religious architecture across multiple locations in Tamil Nadu.</li>
  <li><strong>Premium Residential Flats:</strong> Modern living spaces delivered in prime areas like T. Nagar, Kolathur, and West Mambalam.</li>
  <li><strong>Industrial Facilities:</strong> Major factory complexes including the Ford Alliance Group at MM Nagar.</li>
</ul>
<a href='/projects' class='chat-link'>Explore our full portfolio &rarr;</a>`,
          isHtml: true,
          options: [{ label: "Back to Main Menu", value: "menu" }],
        });
      } else if (value === "about") {
        addMessage({
          sender: "bot",
          text: `<strong>Delphin Associates</strong> is a premier civil construction company headquartered in Chennai, Tamil Nadu.<br/><br/>
Established in <strong>1999</strong>, we bring over <strong>25 years of proven experience</strong> to every site, ensuring 100% quality assurance.<br/><br/>
Our core motto is simple: <em>"We Create Comfort."</em> We focus on building lifelong trust through unparalleled quality, whether constructing a single-family home or a massive industrial campus.<br/><br/>
<a href='/about' class='chat-link'>Read the full story &rarr;</a>`,
          isHtml: true,
          options: [{ label: "Back to Main Menu", value: "menu" }],
        });
      } else if (value === "other") {
        setFormStep("name");
        addMessage({
          sender: "bot",
          text: "No problem! Let us know how we can help. First, what is your Full Name?",
        });
      } else if (value === "ask_anything") {
        setFormStep("ask_anything_mode");
        addMessage({
          sender: "bot",
          text: "Sure! What would you like to know about Delphin Associates? You can simply type your question below:",
        });
      } else if (value === "menu") {
        setFormStep("none");
        addMessage({
          sender: "bot",
          text: "Here is the main menu. Please select an option:",
          options: [
            { label: "1. Our Services", value: "services" },
            { label: "2. Our Projects", value: "projects" },
            { label: "3. About Us", value: "about" },
            { label: "4. Contact Us", value: "contact" },
            { label: "5. Other Inquiries", value: "other" },
            { label: "6. Ask a Question", value: "ask_anything" },
            { label: "7. Exit Chat", value: "exit" },
          ],
        });
      } else if (value === "exit") {
        addMessage({ sender: "bot", text: "Thank you for visiting Delphin Associates. Have a great day!" });
        setFormStep("none");
        
        setTimeout(() => {
          setIsOpen(false);
          setMessages([{
            id: Date.now().toString(),
            sender: "bot",
            text: "Hi! Welcome to Delphin Associates. How can we help you today?",
            options: [
              { label: "1. Our Services", value: "services" },
              { label: "2. Our Projects", value: "projects" },
              { label: "3. About Us", value: "about" },
              { label: "4. Contact Us", value: "contact" },
              { label: "5. Other Inquiries", value: "other" },
              { label: "6. Ask a Question", value: "ask_anything" },
              { label: "7. Exit Chat", value: "exit" },
            ],
          }]);
        }, 1500);
      }
    }, 1000);
  };

  const attemptSubmitForm = async (finalData: FormData) => {
    setIsTyping(true);
    addMessage({ sender: "bot", text: "Submitting your inquiry... Please wait." });

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(finalData),
      });

      const result = await response.json();
      setIsTyping(false);

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Failed to send message.");
      }

      setFormStep("done");
      addMessage({
        sender: "bot",
        text: "Thank you for your message! We will get back to you as soon as possible.",
        options: [{ label: "Back to Main Menu", value: "menu" }],
      });
      // Reset form data for future use
      setFormData({ name: "", email: "", phone: "", subject: "Chatbot Inquiry", message: "" });
    } catch (err: any) {
      console.error("Chatbot form error:", err);
      setIsTyping(false);
      setFormStep("none");
      addMessage({
        sender: "bot",
        text: `Sorry, there was an error submitting your message: ${err.message || "Please try again later or use our contact page."}`,
        options: [{ label: "Back to Main Menu", value: "menu" }],
      });
    }
  };

  const handleSend = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputValue.trim()) return;

    const userText = inputValue;
    addMessage({ sender: "user", text: userText });
    setInputValue("");
    setIsTyping(true);

    setTimeout(() => {
      setIsTyping(false);
      if (formStep === "name") {
        setFormData((prev) => ({ ...prev, name: userText }));
        setFormStep("email");
        addMessage({ sender: "bot", text: `Thanks, ${userText}! What is your Email Address?` });
      } else if (formStep === "email") {
        // Simple email validation
        if (!/\S+@\S+\.\S+/.test(userText)) {
          addMessage({ sender: "bot", text: "Please enter a valid email address." });
          return;
        }
        setFormData((prev) => ({ ...prev, email: userText }));
        setFormStep("phone");
        addMessage({ sender: "bot", text: "Got it. What is your Phone Number?" });
      } else if (formStep === "phone") {
        setFormData((prev) => ({ ...prev, phone: userText }));
        setFormStep("subject");
        addMessage({
          sender: "bot",
          text: "What is the subject of your inquiry? Please select an option below:",
          options: [
            { label: "Residential Construction", value: "residential" },
            { label: "Industrial & Commercial", value: "industrial" },
            { label: "Institutional Buildings", value: "institutional" },
            { label: "Church Buildings", value: "church" },
            { label: "Consultancy Services", value: "consultancy" },
            { label: "Other Inquiry", value: "other" },
          ],
        });
      } else if (formStep === "subject") {
        // If user typed essentially instead of clicking option
        setFormData((prev) => ({ ...prev, subject: userText }));
        setFormStep("message");
        addMessage({
          sender: "bot",
          text: "Great! Finally, please tell us how we can help you (your message/inquiry):",
        });
      } else if (formStep === "message") {
        const finalData = { ...formData, message: userText };
        setFormData(finalData);
        attemptSubmitForm(finalData);
      } else if (formStep === "ask_anything_mode") {
        let answer = getAnswerFromKnowledgeBase(userText);
        
        // Append a dynamic marketing hook to convert every question into a potential lead
        const isFallback = answer.includes("I don't have that specific information");
        if (!isFallback) {
          const marketingHooks = [
            "<br/><br/><div style='margin-top:0.8rem; padding:0.85rem; background-color:rgba(231,174,48,0.10); border-left:3px solid #E7AE30;'><strong style='color:#FBDF68; font-size:0.95rem;'>Ready to build your dream project?</strong><br/><span style='font-size:0.85rem; color:rgba(245,242,235,0.7); display:block; margin-top:0.2rem;'>Connect with our Senior Civil Engineers right now to get a precise quote and flawless execution.</span></div>",
            "<br/><br/><div style='margin-top:0.8rem; padding:0.85rem; background-color:rgba(231,174,48,0.10); border-left:3px solid #E7AE30;'><strong style='color:#FBDF68; font-size:0.95rem;'>Why compromise on quality?</strong><br/><span style='font-size:0.85rem; color:rgba(245,242,235,0.7); display:block; margin-top:0.2rem;'>At Delphin Associates, we deliver zero-delay, turnkey construction. Click 'Book a Free Consultation' below to start your journey today!</span></div>",
            "<br/><br/><div style='margin-top:0.8rem; padding:0.85rem; background-color:rgba(231,174,48,0.10); border-left:3px solid #E7AE30;'><strong style='color:#FBDF68; font-size:0.95rem;'>We build perfectly in Chennai.</strong><br/><span style='font-size:0.85rem; color:rgba(245,242,235,0.7); display:block; margin-top:0.2rem;'>Loved this answer? Imagine what we can do for your actual house. Let’s sit down and discuss your 3D elevation today.</span></div>",
            "<br/><br/><div style='margin-top:0.8rem; padding:0.85rem; background-color:rgba(231,174,48,0.10); border-left:3px solid #E7AE30;'><strong style='color:#FBDF68; font-size:0.95rem;'>Looking for a trustworthy contractor?</strong><br/><span style='font-size:0.85rem; color:rgba(245,242,235,0.7); display:block; margin-top:0.2rem;'>Your search ends here. We provide 100% transparent pricing and daily site updates. Book an appointment with us below!</span></div>"
          ];
          const hook = marketingHooks[Math.floor(Math.random() * marketingHooks.length)];
          answer = answer + hook;
        }

        addMessage({
          sender: "bot",
          text: answer,
          isHtml: true,
          options: [
            { label: "Book a Free Consultation Now", value: "contact" },
            { label: "Back to Main Menu", value: "menu" }
          ]
        });
      } else {
        // Fallback for random talk
        addMessage({
          sender: "bot",
          text: "I am a simple virtual assistant. Please select an option from below to proceed:",
          options: [
            { label: "1. Our Services", value: "services" },
            { label: "2. Our Projects", value: "projects" },
            { label: "3. About Us", value: "about" },
            { label: "4. Contact Us", value: "contact" },
            { label: "5. Other Inquiries", value: "other" },
            { label: "6. Ask a Question", value: "ask_anything" },
            { label: "7. Exit Chat", value: "exit" },
          ],
        });
      }
    }, 1200);
  };

  // Prevent input when submitting or when there are predefined options to choose from
  const lastBotMsg = [...messages].reverse().find(m => m.sender === 'bot');
  const isWaitingForOption = lastBotMsg?.options && lastBotMsg.options.length > 0 && formStep !== "ask_anything_mode";
  const inputDisabled = formStep === "submitting" || !!isWaitingForOption;

  if (tier === 'very-low') {
    return null;
  }

  const EASE = [0.16, 1, 0.3, 1] as const;
  const cleanLabel = (label: string) => label.replace(/^\d+\.\s*/, "");

  return (
    // Only cover the whole screen while the chat is open. A permanent invisible
    // full-screen fixed layer touches the top and bottom edges, and iOS 26 Safari
    // samples such layers to colour its status bar and toolbar (solid black bars).
    <div
      data-chatbot
      className={`pointer-events-none fixed flex items-end justify-end sm:inset-auto sm:bottom-8 sm:right-8 ${
        isOpen || shellOpen ? "inset-0" : "bottom-0 right-0"
      } ${isOpen ? "z-[60]" : "z-[45]"}`}
    >
      <AnimatePresence onExitComplete={() => setShellOpen(false)}>
        {isOpen && (
          <motion.div
            key="chat-window"
            initial={isMobile ? { y: "100%" } : { opacity: 0, y: 30, scale: 0.96 }}
            animate={isMobile ? { y: 0 } : { opacity: 1, y: 0, scale: 1 }}
            exit={isMobile ? { y: "100%" } : { opacity: 0, y: 30, scale: 0.96 }}
            transition={{ duration: 0.5, ease: EASE }}
            style={{ transformOrigin: "bottom right" }}
            className="pointer-events-auto absolute inset-0 flex flex-col overflow-hidden bg-ink-800 pt-[env(safe-area-inset-top)] text-paper sm:pt-0 shadow-[0_30px_80px_rgba(0,0,0,0.55)] sm:inset-auto sm:bottom-0 sm:right-0 sm:h-[620px] sm:max-h-[calc(100svh-6rem)] sm:w-[400px] sm:border sm:border-gold-500/25"
            role="dialog"
            aria-label="Delphin Associates assistant"
            data-lenis-prevent
          >
            {/* Header */}
            <div className="relative shrink-0 overflow-hidden bg-ink px-5 pb-5 pt-5">
              <div className="pointer-events-none absolute -right-10 -top-16 h-40 w-40 rounded-full bg-gold-500/15 blur-3xl" aria-hidden />
              <div className="relative flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="relative flex h-12 w-12 items-center justify-center border border-gold-500/40 bg-ink-800">
                    <svg viewBox="0 0 64 40" className="h-6 w-9 text-gold-400" fill="none" aria-hidden>
                      <path d="M2 38 L32 6 L62 38" stroke="currentColor" strokeWidth="5" />
                      <path d="M18 38 L32 22 L46 38" stroke="currentColor" strokeWidth="4" />
                    </svg>
                    <span className="absolute -bottom-1 -right-1 h-3 w-3 rounded-full border-2 border-ink bg-emerald-500" aria-hidden />
                  </span>
                  <div>
                    <p className="font-logo text-[15px] font-bold uppercase tracking-[0.12em] text-paper">Delphin Associates</p>
                    <p className="mt-0.5 flex items-center gap-2 font-display text-[11px] uppercase tracking-[0.22em] text-gold-400">
                      Site assistant · Online
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="flex h-10 w-10 items-center justify-center border border-paper/15 text-paper/70 transition-colors hover:border-gold-500 hover:text-gold-400"
                  aria-label="Close chat"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              {/* Quick actions */}
              <div className="relative mt-4 grid grid-cols-2 gap-2">
                <a href={company.phones[0].href} className="flex items-center justify-center gap-2 border border-paper/10 py-2 font-display text-xs font-semibold uppercase tracking-[0.18em] text-paper/80 transition-colors hover:border-gold-500/60 hover:text-gold-300">
                  <Phone className="h-3.5 w-3.5 text-gold-500" aria-hidden /> Call us
                </a>
                <a href={`mailto:${company.emails[0]}`} className="flex items-center justify-center gap-2 border border-paper/10 py-2 font-display text-xs font-semibold uppercase tracking-[0.18em] text-paper/80 transition-colors hover:border-gold-500/60 hover:text-gold-300">
                  <Mail className="h-3.5 w-3.5 text-gold-500" aria-hidden /> Email
                </a>
              </div>
            </div>
            <span className="block h-[2px] w-full shrink-0 bg-gold-metal" aria-hidden />

            {/* Messages */}
            <div className="flex-1 space-y-5 overflow-y-auto overscroll-contain px-5 py-6 [scrollbar-color:#9A5A06_transparent] [scrollbar-width:thin]" data-lenis-prevent>
              {messages.map((msg) => {
                const bot = msg.sender === "bot";
                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, ease: EASE }}
                    className={`flex ${bot ? "justify-start" : "justify-end"}`}
                  >
                    <div className={`flex max-w-[88%] flex-col ${bot ? "items-start" : "items-end"}`}>
                      {msg.text && (
                        <div
                          className={`px-4 py-3 text-[14px] leading-relaxed ${
                            bot ? "border-l-2 border-gold-500 bg-ink-600 text-paper/90" : "bg-gold-metal font-medium text-ink"
                          }`}
                        >
                          {msg.isHtml ? <div className="chat-html" dangerouslySetInnerHTML={{ __html: msg.text }} /> : msg.text}
                        </div>
                      )}
                      {msg.options && (
                        <div className="mt-3 flex w-full min-w-[15rem] flex-col gap-2">
                          {msg.options.map((opt, i) => (
                            <motion.button
                              key={opt.value + i}
                              type="button"
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ duration: 0.4, delay: 0.1 + i * 0.05, ease: EASE }}
                              onClick={() => handleOptionClick(opt.value, cleanLabel(opt.label))}
                              className="group flex items-center justify-between gap-3 border border-paper/15 bg-ink-700/60 px-4 py-3 text-left font-display text-[13px] font-semibold uppercase tracking-[0.14em] text-paper/85 transition-all duration-300 hover:border-gold-500/70 hover:bg-gold-500/10 hover:text-gold-300"
                            >
                              <span className="flex items-center gap-3">
                                <span className="text-gold-500/70">{String(i + 1).padStart(2, "0")}</span>
                                {cleanLabel(opt.label)}
                              </span>
                              <ArrowUpRight className="h-4 w-4 shrink-0 text-gold-500 opacity-40 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" aria-hidden />
                            </motion.button>
                          ))}
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}

              {(isTyping || formStep === "submitting") && (
                <div className="flex justify-start">
                  <div className="flex items-center gap-1.5 border-l-2 border-gold-500 bg-ink-600 px-4 py-3.5" aria-label="Assistant is typing">
                    {[0, 1, 2].map((i) => (
                      <motion.span
                        key={i}
                        animate={reducedMotion ? undefined : { y: [0, -4, 0], opacity: [0.4, 1, 0.4] }}
                        transition={{ repeat: Infinity, duration: 0.8, ease: "easeInOut", delay: i * 0.15 }}
                        className="h-1.5 w-1.5 rounded-full bg-gold-400"
                      />
                    ))}
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Composer */}
            <form onSubmit={handleSend} className="shrink-0 border-t border-paper/10 bg-ink px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4">
              <div className={`flex items-center gap-2 border bg-ink-700 pl-4 transition-colors ${inputDisabled ? "border-paper/5 opacity-60" : "border-paper/15 focus-within:border-gold-500"}`}>
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder={isWaitingForOption ? "Choose an option above..." : "Type your message..."}
                  disabled={inputDisabled}
                  className="h-12 flex-1 bg-transparent text-[14px] text-paper outline-none placeholder:text-paper/35 disabled:cursor-not-allowed"
                  aria-label="Message"
                />
                <button
                  type="submit"
                  disabled={inputDisabled || !inputValue.trim()}
                  className="flex h-12 w-12 items-center justify-center bg-gold-metal text-ink transition-opacity disabled:opacity-40"
                  aria-label="Send message"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Proactive nudge */}
      <AnimatePresence>
        {showNotification && !isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.95 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="pointer-events-auto absolute bottom-[calc(6rem+env(safe-area-inset-bottom))] right-4 w-[min(18rem,calc(100vw-2rem))] sm:bottom-20 sm:right-0"
          >
            <button
              type="button"
              onClick={() => { setIsOpen(true); setShowNotification(false); setHasUnread(false); }}
              className="relative block w-full border border-gold-500/40 bg-ink-800 p-4 pr-10 text-left shadow-[0_20px_50px_rgba(0,0,0,0.45)]"
            >
              <span className="block font-display text-lg font-bold uppercase tracking-wide text-paper">Planning a build?</span>
              <span className="mt-1 block text-sm text-paper/60">Ask us anything about your project.</span>
              <span className="absolute bottom-0 left-0 h-[2px] w-full bg-gold-metal" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => setShowNotification(false)}
              className="absolute right-2 top-2 p-1 text-paper/50 transition-colors hover:text-paper"
              aria-label="Dismiss"
            >
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Launcher */}
      {!isOpen && (
        <motion.button
          type="button"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          whileTap={{ scale: 0.94 }}
          onClick={() => { setIsOpen(true); setShowNotification(false); setHasUnread(false); }}
          className="group pointer-events-auto relative mb-[max(1rem,env(safe-area-inset-bottom))] mr-[max(1rem,env(safe-area-inset-right))] flex h-14 items-center overflow-hidden bg-ink shadow-[0_12px_35px_rgba(0,0,0,0.45)] ring-1 ring-gold-500/50 sm:mb-0 sm:mr-0"
          aria-label="Open chat"
        >
          <span className="max-w-0 overflow-hidden whitespace-nowrap font-display text-sm font-semibold uppercase tracking-[0.18em] text-paper transition-all duration-500 ease-expo group-hover:max-w-[10rem] group-hover:pl-5">
            Talk to us
          </span>
          <span className="flex h-14 w-14 items-center justify-center bg-gold-metal text-ink">
            <MessageSquare className="h-6 w-6" />
          </span>
          {hasUnread && (
            <span className="absolute right-1.5 top-1.5 flex h-3 w-3">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ink/70" />
              <span className="relative inline-flex h-3 w-3 rounded-full border-2 border-gold-300 bg-ink" />
            </span>
          )}
        </motion.button>
      )}
    </div>
  );
}
