'use client';

import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Bell, ExternalLink, PlayCircle, Sparkles } from 'lucide-react';

export function extractYoutubeVideoId(input?: string | null): string | null {
  if (!input) return null;
  const trimmed = input.trim();
  if (!trimmed) return null;

  // Raw 11-char YouTube ID
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }

  try {
    const url = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
    const hostname = url.hostname.replace(/^www\./, '').toLowerCase();

    if (hostname === 'youtu.be') {
      const id = url.pathname.split('/').filter(Boolean)[0];
      return id && /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }

    if (hostname.includes('youtube.com') || hostname.includes('youtube-nocookie.com')) {
      const vParam = url.searchParams.get('v');
      if (vParam && /^[a-zA-Z0-9_-]{11}$/.test(vParam)) {
        return vParam;
      }

      const pathParts = url.pathname.split('/').filter(Boolean);
      const markerIdx = pathParts.findIndex((p) => ['embed', 'shorts', 'live', 'v'].includes(p));
      if (markerIdx !== -1 && pathParts[markerIdx + 1]) {
        const id = pathParts[markerIdx + 1];
        return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
      }
    }
  } catch {
    // Fallback regex extraction
    const match = trimmed.match(/(?:youtube\.com\/(?:watch\?.*v=|embed\/|shorts\/|live\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
    if (match?.[1]) return match[1];
  }

  return null;
}

interface AnalyzerPopupModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  message?: string;
  videoUrl?: string;
  ctaText?: string;
  ctaUrl?: string;
  dontShowAgain: boolean;
  onDontShowAgainChange: (checked: boolean) => void;
  onConfirmClose: () => void;
  isNew?: boolean;
}

export function AnalyzerPopupModal({
  isOpen,
  onOpenChange,
  title,
  message,
  videoUrl,
  ctaText,
  ctaUrl,
  dontShowAgain,
  onDontShowAgainChange,
  onConfirmClose,
  isNew = false,
}: AnalyzerPopupModalProps) {
  const videoId = extractYoutubeVideoId(videoUrl);
  const safeCtaUrl = ctaUrl?.trim();
  const hasCta = Boolean(ctaText?.trim() && safeCtaUrl);

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl bg-zinc-950/95 backdrop-blur-2xl border-primary/30 rounded-3xl shadow-[0_0_50px_rgba(255,193,7,0.15)] p-5 sm:p-6 max-h-[92dvh] overflow-y-auto">
        <DialogHeader className="space-y-2 text-left">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-primary/15 border border-primary/30 text-primary text-[0.65rem] font-black uppercase tracking-widest">
              <Bell className="h-3 w-3" />
              {isNew ? 'Novidade' : 'Aviso'}
            </span>
          </div>
          <DialogTitle className="text-xl sm:text-2xl font-headline font-black tracking-tight text-white flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary shrink-0" />
            <span>{title?.trim() || 'Comunicado Importante'}</span>
          </DialogTitle>
          {!message?.trim() && (
            <DialogDescription className="sr-only">
              Comunicado com vídeo explicativo no Analisador.
            </DialogDescription>
          )}
        </DialogHeader>

        <div className="space-y-4 py-2">
          {videoId && (
            <div className="relative w-full aspect-video rounded-2xl overflow-hidden border border-primary/30 bg-black shadow-xl">
              <iframe
                src={`https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1&playsinline=1`}
                title={title || 'Vídeo do Comunicado'}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>
          )}

          {videoUrl?.trim() && !videoId && (
            <div className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-zinc-300">
                <PlayCircle className="h-4 w-4 text-primary shrink-0" />
                <span>Acesse o vídeo pelo link abaixo:</span>
              </div>
              <Button asChild size="sm" variant="outline" className="h-8 text-xs border-primary/30 text-primary">
                <a href={videoUrl.trim()} target="_blank" rel="noopener noreferrer">
                  Assistir <ExternalLink className="h-3 w-3 ml-1" />
                </a>
              </Button>
            </div>
          )}

          {message?.trim() && (
            <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10">
              <p className="text-sm leading-relaxed text-zinc-200 whitespace-pre-line">
                {message.trim()}
              </p>
            </div>
          )}

          <div
            className="flex items-center space-x-3 p-3.5 bg-white/5 rounded-xl border border-white/10 cursor-pointer hover:bg-white/10 transition-colors"
            onClick={() => onDontShowAgainChange(!dontShowAgain)}
          >
            <Checkbox
              id="analyzer-popup-dont-show"
              checked={dontShowAgain}
              onCheckedChange={(checked) => onDontShowAgainChange(Boolean(checked))}
            />
            <label
              htmlFor="analyzer-popup-dont-show"
              className="text-xs font-semibold text-zinc-300 cursor-pointer select-none leading-tight"
            >
              Não mostrar este aviso automaticamente novamente
            </label>
          </div>
        </div>

        <DialogFooter className="flex-col sm:flex-row gap-2 sm:justify-between items-stretch sm:items-center pt-1">
          {hasCta ? (
            <Button
              asChild
              className="h-11 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-black font-black uppercase tracking-tight shadow-lg shadow-primary/20"
            >
              <a
                href={safeCtaUrl}
                target={safeCtaUrl?.startsWith('http') ? '_blank' : undefined}
                rel={safeCtaUrl?.startsWith('http') ? 'noopener noreferrer' : undefined}
                onClick={onConfirmClose}
              >
                <span>{ctaText?.trim()}</span>
                <ExternalLink className="h-4 w-4 ml-1.5" />
              </a>
            </Button>
          ) : (
            <span className="text-[0.65rem] text-muted-foreground hidden sm:inline">
              Você pode rever este aviso clicando no sino no topo da tela.
            </span>
          )}

          <Button
            onClick={onConfirmClose}
            variant={hasCta ? 'outline' : 'default'}
            className={
              hasCta
                ? 'h-11 rounded-xl border-white/15 bg-white/5 hover:bg-white/10 text-white font-bold'
                : 'h-11 rounded-xl bg-primary hover:bg-primary/90 text-black font-black uppercase tracking-tight w-full sm:w-auto px-6'
            }
          >
            Entendi, ir para o Analisador
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
