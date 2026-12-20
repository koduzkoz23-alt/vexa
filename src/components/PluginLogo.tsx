import {
  Activity,
  BarChart3,
  BookOpen,
  Bot,
  Calendar,
  Compass,
  Cpu,
  Dna,
  Flame,
  Globe,
  HardDrive,
  Heart,
  Home,
  Infinity as InfinityIcon,
  Layers,
  Lock,
  Mail,
  Microscope,
  Moon,
  Music,
  Palette,
  Plane,
  Play,
  Radar,
  Scale,
  Shield,
  ShoppingBag,
  Sparkles,
  Sun,
  Trophy,
  Video,
  Volume2,
  Wand2,
} from 'lucide-react';

interface PluginLogoProps {
  glyph: string;
  brandBg: string;
  brandFg?: string;
  name: string;
}

export function PluginLogo({ glyph, brandBg, brandFg = '#FFFFFF', name }: PluginLogoProps) {
  const boxStyle = { backgroundColor: brandBg, color: brandFg };

  const renderGlyph = () => {
    switch (glyph) {
      case 'drive':
        return (
          <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
            <path fill="#0F9D58" d="M8.5 3.5L2 14.8l3.2 5.5 6.5-11.3z" />
            <path fill="#F4B400" d="M15.5 3.5H8.5l6.5 11.3h7z" />
            <path fill="#4285F4" d="M5.2 20.3h13.6l3.2-5.5H8.4z" />
          </svg>
        );
      case 'gmail':
        return (
          <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
            <path fill="#EA4335" d="M4 6v12h3V10.5l5 3.8 5-3.8V18h3V6l-8 6z" />
            <path fill="#4285F4" d="M4 6v12h3V10.5z" />
            <path fill="#34A853" d="M17 10.5V18h3V6l-3 2.3z" />
            <path fill="#FBBC05" d="M17 6l-5 3.8L7 6H4l8 6 8-6z" />
          </svg>
        );
      case 'gcal':
        return (
          <div className="flex h-6 w-6 items-center justify-center rounded-md bg-white text-[11px] font-bold text-[#1A73E8] border-2 border-[#34A853]">
            31
          </div>
        );
      case 'outlook':
        return (
          <div className="flex h-6 w-6 items-center justify-center rounded-md bg-[#0078D4] text-[12px] font-bold text-white">
            O
          </div>
        );
      case 'github':
        return (
          <svg viewBox="0 0 24 24" className="h-5 w-5 fill-white" aria-hidden="true">
            <path d="M12 2a10 10 0 00-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.9 1.53 2.36 1.09 2.93.83.09-.65.35-1.09.64-1.34-2.22-.25-4.56-1.11-4.56-4.95 0-1.09.39-1.99 1.03-2.69-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.03a9.6 9.6 0 015 0c1.91-1.3 2.75-1.03 2.75-1.03.55 1.38.2 2.4.1 2.65.64.7 1.03 1.6 1.03 2.69 0 3.85-2.34 4.7-4.57 4.95.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0012 2z" />
          </svg>
        );
      case 'dropbox':
        return (
          <svg viewBox="0 0 24 24" className="h-5 w-5 fill-[#0061FF]" aria-hidden="true">
            <path d="M7 4l5 3.2L7 10.4 2 7.2zm10 0l5 3.2-5 3.2-5-3.2zM2 13.6l5-3.2 5 3.2-5 3.2zm15-3.2l5 3.2-5 3.2-5-3.2zm-10 7.7l5-3.2 5 3.2-5 3.2z" />
          </svg>
        );
      case 'stripe':
        return <span className="font-display text-[17px] font-bold">S</span>;
      case 'canva':
        return <span className="font-serif italic text-[11px] font-bold">Canva</span>;
      case 'hubspot':
        return <span className="font-display text-[15px] font-bold">H</span>;
      case 'shopify':
        return <ShoppingBag className="h-4.5 w-4.5" aria-hidden="true" />;
      case 'wordpress':
        return <span className="font-serif text-[16px] font-bold">W</span>;
      case 'wix':
        return <span className="font-display text-[11px] font-bold tracking-tight">WIX</span>;
      case 'vercel':
        return (
          <svg viewBox="0 0 24 24" className="h-4 w-4 fill-white" aria-hidden="true">
            <path d="M12 4L21 20H3z" />
          </svg>
        );
      case 'binance':
        return (
          <svg viewBox="0 0 24 24" className="h-5 w-5 fill-[#F3BA2F]" aria-hidden="true">
            <path d="M12 4l4 4-4 4-4-4zm-6 6l2.5 2.5L6 15l-2.5-2.5zm12 0l2.5 2.5L18 15l-2.5-2.5zm-6 2l4 4-4 4-4-4z" />
          </svg>
        );
      case 'linkedin':
        return <span className="font-display text-[16px] font-bold">in</span>;
      case 'etsy':
        return <span className="font-serif text-[17px] font-bold">E</span>;
      case 'notion':
        return <span className="font-serif text-[15px] font-bold">N</span>;
      case 'slack':
        return (
          <div className="grid grid-cols-2 gap-0.5 h-4 w-4">
            <span className="rounded-full bg-[#36C5F0]" />
            <span className="rounded-full bg-[#2EB67D]" />
            <span className="rounded-full bg-[#ECB22E]" />
            <span className="rounded-full bg-[#E01E5A]" />
          </div>
        );
      case 'zoom':
        return <Video className="h-4.5 w-4.5" aria-hidden="true" />;
      case 'heart':
        return <Heart className="h-4.5 w-4.5 fill-current" aria-hidden="true" />;
      case 'shop':
        return <span className="text-[11px] font-bold tracking-tight">shop</span>;
      case 'mail':
      case 'envelope':
        return <Mail className="h-4.5 w-4.5" aria-hidden="true" />;
      case 'ical':
        return (
          <div className="flex flex-col items-center leading-none">
            <span className="text-[7px] font-bold text-rose-500 uppercase">Sal</span>
            <span className="text-[13px] font-bold text-zinc-900">1</span>
          </div>
        );
      case 'elevenlabs':
        return <span className="font-mono text-[13px] font-bold">II</span>;
      case 'sonos':
        return <Volume2 className="h-4.5 w-4.5" aria-hidden="true" />;
      case 'tripsy':
      case 'plane':
      case 'skyscanner':
        return <Plane className="h-4.5 w-4.5" aria-hidden="true" />;
      case 'home':
      case 'smarthome':
        return <Home className="h-4.5 w-4.5" aria-hidden="true" />;
      case 'flame':
        return <Flame className="h-4.5 w-4.5" aria-hidden="true" />;
      case 'infinity':
        return <InfinityIcon className="h-4.5 w-4.5" aria-hidden="true" />;
      case 'layers':
      case 'grid-color':
        return <Layers className="h-4.5 w-4.5" aria-hidden="true" />;
      case 'supabase':
        return <Cpu className="h-4.5 w-4.5" aria-hidden="true" />;
      case 'dna':
        return <Dna className="h-4.5 w-4.5" aria-hidden="true" />;
      case 'microscope':
        return <Microscope className="h-4.5 w-4.5" aria-hidden="true" />;
      case 'atom':
      case 'molecule':
      case 'undermind':
        return <Sparkles className="h-4.5 w-4.5" aria-hidden="true" />;
      case 'shield-lock':
      case 'bug-shield':
      case 'bitdefender':
        return <Shield className="h-4.5 w-4.5" aria-hidden="true" />;
      case 'radar':
        return <Radar className="h-4.5 w-4.5" aria-hidden="true" />;
      case 'music':
        return <Music className="h-4.5 w-4.5" aria-hidden="true" />;
      case 'compass':
        return <Compass className="h-4.5 w-4.5" aria-hidden="true" />;
      case 'tarot':
      case 'tarot-sun':
        return <Sun className="h-4.5 w-4.5" aria-hidden="true" />;
      case 'moon':
        return <Moon className="h-4.5 w-4.5" aria-hidden="true" />;
      case 'trophy':
        return <Trophy className="h-4.5 w-4.5" aria-hidden="true" />;
      case 'bot':
        return <Bot className="h-4.5 w-4.5" aria-hidden="true" />;
      case 'scale':
        return <Scale className="h-4.5 w-4.5" aria-hidden="true" />;
      case 'book':
        return <BookOpen className="h-4.5 w-4.5" aria-hidden="true" />;
      case 'bar-chart':
      case 'powerbi':
      case 'chart':
      case 'finance-up':
        return <BarChart3 className="h-4.5 w-4.5" aria-hidden="true" />;
      case 'palette':
        return <Palette className="h-4.5 w-4.5" aria-hidden="true" />;
      case 'play-edit':
      case 'youtube':
        return <Play className="h-4.5 w-4.5 fill-current" aria-hidden="true" />;
      case 'hevy':
      case 'coros':
      case 'fitness':
      case 'tredict':
        return <Activity className="h-4.5 w-4.5" aria-hidden="true" />;
      case 'wizard':
        return <Wand2 className="h-4.5 w-4.5" aria-hidden="true" />;
      case 'gcal-2':
        return <Calendar className="h-4.5 w-4.5" aria-hidden="true" />;
      case 'lock':
        return <Lock className="h-4.5 w-4.5" aria-hidden="true" />;
      case 'drive-storage':
        return <HardDrive className="h-4.5 w-4.5" aria-hidden="true" />;
      case 'sites':
        return <Globe className="h-4.5 w-4.5" aria-hidden="true" />;
      default:
        return (
          <span className="font-display text-[13px] font-bold tracking-tight">
            {name.slice(0, 2).toUpperCase()}
          </span>
        );
    }
  };

  return (
    <div
      style={boxStyle}
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] overflow-hidden select-none"
      aria-hidden="true"
    >
      {renderGlyph()}
    </div>
  );
}
