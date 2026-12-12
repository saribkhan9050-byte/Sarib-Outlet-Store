import React, {useState} from 'react';
import {Mail, MessageCircle, Phone} from 'lucide-react';
import {useStore} from '../context/StoreContext';
import {HERO_IMAGE, IMG_SHIRTS} from '../data/seedCatalog';
import {SafeImage} from '../components/SafeImage';
import {toWhatsAppDigits} from '../utils/format';

export const AboutPage: React.FC = () => {
  const {navigate} = useStore();
  return (
    <main className="bg-[#000000] text-white">
      <section className="bg-[#111111] border-b border-white/10 text-white py-20 px-4 sm:px-8">
        <div className="max-w-[1200px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs uppercase tracking-[0.22em] text-[#A3A3A3]">Our Heritage</p>
            <h1 className="font-display text-4xl sm:text-6xl font-medium leading-tight">
              Tailored Architectural Restraint
            </h1>
            <p className="text-sm sm:text-base text-white/75 leading-relaxed">
              Founded in Lahore, SO Store bridges centuries-old South Asian textile mastery with contemporary minimalist tailoring. Every collection pairs custom-milled heavyweight organic cotton, Mongolian cashmere blends, and full-grain calfskin crafted to endure across seasons.
            </p>
            <button
              type="button"
              onClick={() => navigate('/shop')}
              className="px-7 py-3.5 bg-white text-[#000000] text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#D4D4D4] transition-colors cursor-pointer"
            >
              Explore the Archive
            </button>
          </div>
          <div className="lg:col-span-6 aspect-[4/3] overflow-hidden bg-[#1A1A1A] border border-white/10">
            <SafeImage src={HERO_IMAGE} alt="SO Store Editorial" className="w-full h-full object-cover" />
          </div>
        </div>
      </section>

      <section className="max-w-[1200px] mx-auto px-4 sm:px-8 py-20 grid grid-cols-1 md:grid-cols-3 gap-8">
        {[
          {
            title: '01. Textile Provenance',
            body: 'From long-staple Pakistani ring-spun cotton to two-ply Giza poplin and European flax linen, every bolt is weight-tested for structure and drape.',
          },
          {
            title: '02. Small-Batch Precision',
            body: 'We release numbered capsule runs rather than disposable fast-fashion cycles, ensuring reinforced seams and natural horn or mother-of-pearl hardware.',
          },
          {
            title: '03. Nationwide Care',
            body: 'Direct Cash on Delivery dispatch across Karachi, Lahore, Islamabad, and 150+ cities with hassle-free 14-day exchanges.',
          },
        ].map((item) => (
          <div key={item.title} className="bg-[#141414] border border-white/10 p-7 space-y-3">
            <h2 className="font-display text-2xl font-medium text-white">{item.title}</h2>
            <p className="text-sm text-[#A3A3A3] leading-relaxed">{item.body}</p>
          </div>
        ))}
      </section>

      <section className="max-w-[1200px] mx-auto px-4 sm:px-8 pb-20">
        <div className="aspect-[16/7] overflow-hidden bg-[#141414] border border-white/10">
          <SafeImage src={IMG_SHIRTS} alt="SO Store Shirting Craftsmanship" className="w-full h-full object-cover" />
        </div>
      </section>
    </main>
  );
};

export const ContactPage: React.FC = () => {
  const {submitInquiry, storeSettings} = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      await submitInquiry({name, email, phone, subject, message});
      setSent(true);
      setName('');
      setEmail('');
      setPhone('');
      setSubject('');
      setMessage('');
    } finally {
      setSending(false);
    }
  };

  const primaryWaHref = `https://wa.me/${toWhatsAppDigits(storeSettings.whatsappNumber)}`;
  const secondaryWa = (storeSettings.secondaryWhatsappNumber || '').trim();
  const secondaryWaHref = secondaryWa ? `https://wa.me/${toWhatsAppDigits(secondaryWa)}` : '';

  return (
    <main className="bg-[#000000] text-white py-14 sm:py-20">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5 space-y-6">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#A3A3A3] mb-2">Client Concierge</p>
            <h1 className="font-display text-4xl sm:text-5xl font-medium">Contact Us</h1>
            <p className="text-sm text-[#A3A3A3] mt-3 leading-relaxed">
              Reach our client care team for sizing guidance, styling questions, or order assistance across Pakistan.
            </p>
          </div>

          <div className="bg-[#141414] border border-white/10 p-6 space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <Phone className="w-4 h-4 text-[#D4D4D4] mt-1 shrink-0" />
              <div>
                <p className="font-semibold text-white">WhatsApp &amp; Telephone</p>
                <p className="text-[#A3A3A3]">
                  {storeSettings.whatsappNumber}
                  {secondaryWa ? ` / ${secondaryWa}` : ''} (Mon–Sat, 10am–8pm PKT)
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-[#D4D4D4] mt-1 shrink-0" />
              <div>
                <p className="font-semibold text-white">Client Care Email</p>
                <p className="text-[#A3A3A3]">saribkhan1313@gmail.com</p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <a
              href={primaryWaHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3.5 bg-white text-[#000000] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#D4D4D4] transition-colors"
            >
              <MessageCircle className="w-4 h-4" /> WhatsApp ({storeSettings.whatsappNumber})
            </a>
            {secondaryWa && (
              <a
                href={secondaryWaHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3.5 border border-white/25 bg-[#141414] text-white text-xs font-semibold uppercase tracking-[0.16em] hover:bg-white hover:text-[#000000] transition-colors"
              >
                <MessageCircle className="w-4 h-4" /> WhatsApp ({secondaryWa})
              </a>
            )}
          </div>
        </div>

        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="lg:col-span-7 bg-[#141414] border border-white/10 p-6 sm:p-10 space-y-5"
        >
          <h2 className="font-display text-3xl font-medium">Send a Message</h2>
          {sent && (
            <p className="p-3 bg-[#1A1A1A] border border-white/25 text-sm text-white">
              Thank you. Your inquiry has been logged with our client care team.
            </p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your Name *"
              className="bg-[#111111] border border-white/20 px-3.5 py-3 text-sm text-white placeholder:text-[#737373] focus:outline-none focus:border-white"
            />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email Address *"
              className="bg-[#111111] border border-white/20 px-3.5 py-3 text-sm text-white placeholder:text-[#737373] focus:outline-none focus:border-white"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Phone Number (Optional)"
              className="bg-[#111111] border border-white/20 px-3.5 py-3 text-sm text-white placeholder:text-[#737373] focus:outline-none focus:border-white"
            />
            <input
              type="text"
              required
              minLength={2}
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Subject *"
              className="bg-[#111111] border border-white/20 px-3.5 py-3 text-sm text-white placeholder:text-[#737373] focus:outline-none focus:border-white"
            />
          </div>
          <textarea
            rows={5}
            required
            minLength={5}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="How can our atelier assist you?"
            className="w-full bg-[#111111] border border-white/20 px-3.5 py-3 text-sm text-white placeholder:text-[#737373] focus:outline-none focus:border-white"
          />
          <button
            type="submit"
            disabled={sending}
            className="px-8 py-4 bg-white text-[#000000] text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#D4D4D4] transition-colors cursor-pointer disabled:opacity-50"
          >
            {sending ? 'Sending...' : 'Submit Inquiry'}
          </button>
        </form>
      </div>
    </main>
  );
};

export const PolicyPage: React.FC<{type: 'privacy' | 'returns' | 'terms'}> = ({type}) => {
  const content = {
    privacy: {
      kicker: 'Data Protection',
      title: 'Privacy Policy',
      sections: [
        {
          h: 'Information We Collect',
          p: 'SO Store collects only the contact, delivery address, and order details necessary to fulfill your purchases across Pakistan and maintain your saved account preferences.',
        },
        {
          h: 'Security & Isolation',
          p: 'Customer contact information and saved addresses are stored in isolated private records accessible solely by you and authorized fulfillment administrators.',
        },
        {
          h: 'Communication Preferences',
          p: 'Newsletter subscribers may opt out at any time. Order confirmation updates are sent strictly for active order fulfillment.',
        },
      ],
    },
    returns: {
      kicker: 'Client Guarantee',
      title: 'Return & Exchange Policy',
      sections: [
        {
          h: '14-Day Seamless Exchange',
          p: 'Unworn garments and footwear in original packaging with intact tags may be exchanged or returned within 14 calendar days of delivery anywhere in Pakistan.',
        },
        {
          h: 'Doorstep Courier Pickup',
          p: 'Message us via WhatsApp Contact with your Order Number (KZR-...) to schedule an express size exchange pickup across Pakistan.',
        },
        {
          h: 'Refund Processing',
          p: 'Refunds for Cash on Delivery and Bank Transfer orders are settled directly via IBAN or Raast within 3–5 business days after quality inspection.',
        },
      ],
    },
    terms: {
      kicker: 'Legal Notice',
      title: 'Terms & Conditions',
      sections: [
        {
          h: 'Pricing & Currency',
          p: 'All prices displayed on SO Store are quoted in Pakistani Rupees (PKR) inclusive of applicable taxes. Shipping charges are calculated transparently at checkout.',
        },
        {
          h: 'Order Fulfillment',
          p: 'Orders placed before 2:00 PM PKT are processed the same business day. Delivery takes 2–4 working days across major Pakistani metropolitan centers.',
        },
        {
          h: 'Intellectual Property',
          p: 'All editorial photography, garment patterns, and SO Store brand marks remain the exclusive property of SO Store.',
        },
      ],
    },
  }[type];

  return (
    <main className="bg-[#000000] text-white py-14 sm:py-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-8 space-y-8">
        <div className="border-b border-white/15 pb-6">
          <p className="text-xs uppercase tracking-[0.2em] text-[#A3A3A3] mb-2">{content.kicker}</p>
          <h1 className="font-display text-4xl sm:text-5xl font-medium">{content.title}</h1>
        </div>
        <div className="space-y-6">
          {content.sections.map((sec) => (
            <section key={sec.h} className="bg-[#141414] border border-white/10 p-6 sm:p-8 space-y-2">
              <h2 className="font-display text-2xl font-medium text-white">{sec.h}</h2>
              <p className="text-sm text-[#A3A3A3] leading-relaxed">{sec.p}</p>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
};
