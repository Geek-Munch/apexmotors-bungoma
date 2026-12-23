import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  HelpCircle,
  ChevronDown,
  ShieldCheck,
  MessageCircle,
  ArrowLeft,
} from 'lucide-react';

const FAQ_CATEGORIES = [
  {
    title: 'Buying & Escrow Protection',
    items: [
      {
        q: 'How does Escrow Protection work?',
        a: 'When you click "Buy Now (Escrow Protected)", your M-Pesa payment is held securely by ApexMotors Bungoma—never sent directly to the seller. You inspect the vehicle, take a test drive, and verify the original NTSA logbook at our Sikata Yard. Funds are only released once you approve the handover.',
      },
      {
        q: 'What happens if the car fails inspection at Sikata Yard?',
        a: 'If a vehicle does not match its listing or fails our 120-point mechanical and document inspection, you can walk away with a 100% refund of your escrow deposit.',
      },
      {
        q: 'Can I book a test drive before paying?',
        a: 'Yes. You can message the seller directly on WhatsApp from any listing card to arrange a viewing and test drive at Sikata Yard during business hours.',
      },
    ],
  },
  {
    title: 'Selling Your Car',
    items: [
      {
        q: 'How do I list my car on ApexMotors Bungoma?',
        a: 'Create a free account (or continue with Google), click "List Car", fill in your vehicle details, upload clear photos, and submit the KSh 500 listing fee via M-Pesa. Our Sikata Yard Admin reviews every listing before it goes live.',
      },
      {
        q: 'What are the fees for private sellers?',
        a: 'There is a one-time KSh 500 listing fee paid via M-Pesa when submitting your ad. Once your car sells through our escrow-protected process, a 10% commission is deducted and the remaining 90% is released to you.',
      },
      {
        q: 'Why does my listing say "Pending Approval"?',
        a: 'To protect buyers from scammers and duplicate ads, our admin team manually reviews all private listings before publishing them on the home page.',
      },
    ],
  },
  {
    title: 'Documents & Location',
    items: [
      {
        q: 'Are logbooks and NTSA records verified?',
        a: 'Yes. During physical handover at Sikata Yard, we cross-check the original logbook, chassis and engine numbers, and NTSA TIMS status before any escrow funds are released.',
      },
      {
        q: 'Where is ApexMotors Bungoma located?',
        a: 'Our inspection yard is in Sikata, Bungoma County. We are open Monday to Saturday, 8:00 AM – 6:00 PM for inspections, test drives, and escrow handovers.',
      },
    ],
  },
];

export default function FAQ() {
  const [openKey, setOpenKey] = useState('0-0');

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-obsidian py-10 px-4 sm:px-6 lg:px-8 transition-colors">
      <div className="max-w-3xl mx-auto">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-600 dark:text-zinc-400 hover:text-gold mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Inventory
        </Link>

        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white dark:bg-white/5 border border-zinc-200 dark:border-white/10 text-[11px] font-semibold text-zinc-700 dark:text-zinc-300 shadow-sm mb-4">
            <HelpCircle className="w-3.5 h-3.5 text-gold" />
            Help Center
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-zinc-900 dark:text-white tracking-tight">
            Frequently Asked <span className="text-gold">Questions</span>
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-3 max-w-xl mx-auto">
            Everything you need to know about buying, selling, inspections, and escrow protection at Sikata Yard.
          </p>
        </div>

        {/* Categories */}
        <div className="space-y-8">
          {FAQ_CATEGORIES.map((category, cIdx) => (
            <section key={category.title}>
              <h2 className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-gold mb-3 px-1">
                {category.title}
              </h2>

              <div className="space-y-2.5">
                {category.items.map((item, iIdx) => {
                  const key = `${cIdx}-${iIdx}`;
                  const isOpen = openKey === key;

                  return (
                    <div
                      key={item.q}
                      className={`rounded-2xl border bg-white dark:bg-charcoal transition-colors ${
                        isOpen
                          ? 'border-gold/60 dark:border-gold/50 shadow-sm'
                          : 'border-zinc-200 dark:border-white/10 hover:border-zinc-300 dark:hover:border-white/20'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setOpenKey(isOpen ? null : key)}
                        className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left"
                      >
                        <span className="text-sm font-bold text-zinc-900 dark:text-white">
                          {item.q}
                        </span>
                        <ChevronDown
                          className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                            isOpen ? 'rotate-180 text-gold' : 'text-zinc-400'
                          }`}
                        />
                      </button>

                      {isOpen && (
                        <div className="px-5 pb-4 pt-3 border-t border-zinc-100 dark:border-white/5 text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                          {item.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>

        {/* Contact CTA Card */}
        <div className="mt-12 bg-white dark:bg-charcoal border border-zinc-200 dark:border-white/10 rounded-2xl p-6 text-center shadow-sm">
          <ShieldCheck className="w-6 h-6 text-gold mx-auto mb-2" />
          <h3 className="text-base font-bold text-zinc-900 dark:text-white">
            Still have a question?
          </h3>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1 mb-4">
            Our Sikata Yard team is happy to help with inspections, escrow, or listing support.
          </p>
          <a
            href="https://wa.me/254712345678"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-obsidian font-bold text-xs transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            Chat on WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}