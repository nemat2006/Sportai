"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Activity, ArrowUp, Bot, Dumbbell, Globe2, LogOut, Menu, MessageCircle, Plus, Salad, Send, Sparkles, Trophy, UserRound, X } from "lucide-react";

type Message = { role: "user" | "assistant"; content: string };
const copy = {
  fa: {
    subtitle: "همراه هوشمند دنیای ورزش", newChat: "گفتگوی جدید", chats: "گفتگو", training: "تمرین و آمادگی", nutrition: "تغذیه ورزشی", analysis: "تحلیل مسابقات", account: "حساب کاربری", logout: "خروج",
    hello: "سلام! آماده‌ای هوشمندتر تمرین کنی؟", intro: "من SportAI هستم؛ درباره تمرین، تغذیه، ریکاوری، تکنیک و دنیای ورزش از من بپرس.",
    placeholder: "سؤال ورزشی‌ات را اینجا بنویس...", welcome: "از کجا شروع کنیم؟", trainingPrompt: "برای هدف من یک برنامه تمرینی طراحی کن", foodPrompt: "اصول تغذیه برای ورزشکاران چیست؟", matchPrompt: "یک مسابقه ورزشی را تحلیل کن",
    disclaimer: "پاسخ‌ها اطلاعات عمومی هستند و جایگزین نظر پزشک، مربی یا متخصص تغذیه نیستند.", thinking: "در حال فکر کردن...", error: "پاسخی دریافت نشد. دوباره تلاش کن.", menu: "منو"
  },
  en: {
    subtitle: "Your intelligent sports companion", newChat: "New chat", chats: "Chat", training: "Training & fitness", nutrition: "Sports nutrition", analysis: "Match analysis", account: "Account", logout: "Sign out",
    hello: "Hey! Ready to train smarter?", intro: "I'm SportAI. Ask me about training, nutrition, recovery, technique, and the world of sports.",
    placeholder: "Ask your sports question...", welcome: "Where should we start?", trainingPrompt: "Build a training plan for my goal", foodPrompt: "What are the nutrition basics for athletes?", matchPrompt: "Help me analyze a sports match",
    disclaimer: "Responses are general information, not a substitute for a qualified clinician, coach, or dietitian.", thinking: "Thinking...", error: "No response received. Please try again.", menu: "Menu"
  }
};

export default function Dashboard({ email }: { email: string }) {
  const [lang, setLang] = useState<"fa"|"en">("fa");
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [sidebar, setSidebar] = useState(false);
  const t = copy[lang];
  const rtl = lang === "fa";

  async function send(text = input) {
    const content = text.trim();
    if (!content || busy) return;
    const next: Message[] = [...messages, { role: "user", content }];
    setMessages(next); setInput(""); setBusy(true);
    try {
      const res = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: next }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || t.error);
      setMessages([...next, { role: "assistant", content: data.reply }]);
    } catch (e) {
      setMessages([...next, { role: "assistant", content: e instanceof Error ? e.message : t.error }]);
    } finally { setBusy(false); }
  }

  async function logout() {
    await createClient().auth.signOut();
    location.href = "/login";
  }

  return (
    <main className="app-shell" dir={rtl ? "rtl" : "ltr"}>
      {sidebar && <button className="mobile-scrim" aria-label="Close menu" onClick={()=>setSidebar(false)}/>}
      <aside className={`sidebar ${sidebar ? "sidebar-open" : ""}`}>
        <a className="brand side-brand" href="/"><span className="brand-mark"><Activity size={21}/></span>Sport<span>AI</span></a>
        <button className="new-chat" onClick={()=>{setMessages([]);setSidebar(false);}}><Plus size={18}/>{t.newChat}</button>
        <div className="side-label">{t.chats}</div>
        <div className="side-empty"><MessageCircle size={18}/><span>{rtl ? "گفتگوهای شما اینجا نمایش داده می‌شوند." : "Your conversations will appear here."}</span></div>
        <div className="side-bottom">
          <div className="profile"><div className="avatar"><UserRound size={17}/></div><div className="profile-copy"><b>{t.account}</b><small>{email}</small></div></div>
          <button className="side-action" onClick={()=>setLang(rtl ? "en" : "fa")}><Globe2 size={17}/>{rtl ? "English" : "فارسی"}</button>
          <button className="side-action" onClick={logout}><LogOut size={17}/>{t.logout}</button>
        </div>
      </aside>

      <section className="main-panel">
        <header className="topbar">
          <button className="mobile-menu" onClick={()=>setSidebar(true)} aria-label={t.menu}><Menu size={21}/></button>
          <div className="top-brand"><span className="brand-mark small"><Activity size={17}/></span><b>SportAI</b><span className="top-subtitle">{t.subtitle}</span></div>
          <button className="language-button" onClick={()=>setLang(rtl ? "en" : "fa")}><Globe2 size={16}/>{rtl ? "EN" : "FA"}</button>
        </header>

        <div className={`chat-area ${messages.length ? "has-messages" : ""}`}>
          {messages.length === 0 ? (
            <div className="welcome">
              <div className="welcome-symbol"><Bot size={34}/><span><Sparkles size={15}/></span></div>
              <div className="eyebrow centered">SPORTS · SCIENCE · PERFORMANCE</div>
              <h1>{t.hello}</h1>
              <p>{t.intro}</p>
              <h3>{t.welcome}</h3>
              <div className="suggestions">
                <button onClick={()=>send(t.trainingPrompt)}><Dumbbell size={19}/><span>{t.trainingPrompt}</span><ArrowUp size={16}/></button>
                <button onClick={()=>send(t.foodPrompt)}><Salad size={19}/><span>{t.foodPrompt}</span><ArrowUp size={16}/></button>
                <button onClick={()=>send(t.matchPrompt)}><Trophy size={19}/><span>{t.matchPrompt}</span><ArrowUp size={16}/></button>
              </div>
            </div>
          ) : (
            <div className="message-list">
              {messages.map((m,i)=><div className={`message-row ${m.role}`} key={i}>
                {m.role === "assistant" && <div className="message-avatar"><Activity size={17}/></div>}
                <div className="message-bubble"><div className="message-role">{m.role === "user" ? (rtl ? "شما" : "You") : "SportAI"}</div><div className="message-text">{m.content}</div></div>
              </div>)}
              {busy && <div className="typing"><span/><span/><span/>{t.thinking}</div>}
            </div>
          )}
        </div>

        <div className="composer-wrap">
          <form className="composer" onSubmit={e=>{e.preventDefault();send();}}>
            <textarea value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();send();}}} placeholder={t.placeholder} rows={1} />
            <button className="send-button" type="submit" disabled={!input.trim()||busy} aria-label="Send"><Send size={18}/></button>
          </form>
          <p className="disclaimer">{t.disclaimer}</p>
        </div>
      </section>
    </main>
  );
}
