import { useCallback } from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { DialogPortal, DialogOverlay } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useTutorialStore } from '@/stores/tutorialStore';
import { getSectionForPath, SECTION_CONTENT } from '@/lib/sectionExplanations';
import type { TourSectionId } from '@/stores/tutorialStore';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';

interface SectionExplainerProps {
  open: boolean;
  onClose: () => void;
  sectionId: TourSectionId;
}

export function SectionExplainer({ open, onClose, sectionId }: SectionExplainerProps) {
  const markSectionSeen = useTutorialStore((s) => s.markSectionSeen);
  const advanceDashboardStep = useTutorialStore((s) => s.advanceDashboardStep);
  const dashboardStep = useTutorialStore((s) => s.dashboardStep);
  const navigate = useNavigate();
  const content = SECTION_CONTENT[sectionId];

  const isDashboardWithSteps =
    sectionId === 'dashboard' && content?.steps && content.steps.length > 0;

  const stepContent = isDashboardWithSteps
    ? content!.steps![Math.min(dashboardStep, content!.steps!.length - 1)]
    : null;
  const currentContent = stepContent ?? content;

  const handleClose = useCallback(() => {
    if (isDashboardWithSteps) {
      advanceDashboardStep();
    } else if (sectionId) {
      markSectionSeen(sectionId);
    }
    onClose();
  }, [
    isDashboardWithSteps,
    sectionId,
    markSectionSeen,
    advanceDashboardStep,
    onClose,
  ]);

  const handleCta = useCallback(() => {
    if (isDashboardWithSteps) advanceDashboardStep();
    else if (sectionId) markSectionSeen(sectionId);
    onClose();
    const ctaHref = stepContent?.cta?.href ?? content?.cta?.href;
    if (ctaHref) navigate(ctaHref);
  }, [
    isDashboardWithSteps,
    sectionId,
    stepContent?.cta?.href,
    content?.cta?.href,
    markSectionSeen,
    advanceDashboardStep,
    onClose,
    navigate,
  ]);

  if (!content) return null;

  const Icon = currentContent.icon;
  const showCta = Boolean(stepContent?.cta ?? (content.cta && !isDashboardWithSteps));

  return (
    <DialogPrimitive.Root open={open} onOpenChange={(isOpen) => !isOpen && handleClose()}>
      <DialogPortal>
        <DialogOverlay
          className="fixed inset-0 z-50 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0"
          style={{ backgroundColor: 'rgba(0,0,0,0.7)' }}
        />
        <DialogPrimitive.Content
          className={cn(
            'fixed left-1/2 top-1/2 z-50 w-[90vw] max-w-sm -translate-x-1/2 -translate-y-1/2',
            'gap-6 p-8 rounded-2xl border-2 shadow-2xl',
            'border-gray-200 bg-white dark:border-border dark:bg-card',
            'data-[state=open]:animate-in data-[state=closed]:animate-out',
            'data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0',
            'data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95'
          )}
          onPointerDownOutside={handleClose}
          onEscapeKeyDown={handleClose}
        >
        <div className="flex flex-col items-center text-center">
          <div
            className={cn(
              'mb-4 flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl',
              showCta
                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400'
                : 'bg-gray-200 text-gray-700 dark:bg-muted dark:text-muted-foreground'
            )}
          >
            <Icon className="h-7 w-7" />
          </div>
          <h2 className="text-lg font-semibold tracking-tight text-gray-900 dark:text-foreground">
            {currentContent.title}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-gray-600 max-w-[280px] dark:text-muted-foreground">
            {currentContent.description}
          </p>
          <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
            {showCta ? (
              <>
                <Button
                  className="h-10 rounded-xl px-4 font-semibold bg-foreground text-background hover:bg-foreground/90 shadow-sm"
                  onClick={handleCta}
                >
                  {stepContent?.cta?.label ?? content.cta!.label}
                </Button>
                <Button
                  variant="outline"
                  className="h-10 rounded-xl px-4 font-semibold border-border shadow-sm"
                  onClick={handleClose}
                >
                  Got it
                </Button>
              </>
            ) : (
              <Button className="h-10 rounded-xl px-4 font-semibold bg-foreground text-background hover:bg-foreground/90 shadow-sm" onClick={handleClose}>
                Got it
              </Button>
            )}
          </div>
          {isDashboardWithSteps && (
            <div className="mt-4 flex gap-1.5">
              {content!.steps!.map((_, i) => (
                <span
                  key={i}
                  className={cn(
                    'h-1.5 rounded-full transition-colors',
                    i <= dashboardStep
                      ? 'w-4 bg-gray-900 dark:bg-foreground'
                      : 'w-1.5 bg-gray-300 dark:bg-muted-foreground/40'
                  )}
                />
              ))}
            </div>
          )}
        </div>
        <DialogPrimitive.Close
          className="absolute right-4 top-4 rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-900 dark:text-muted-foreground dark:hover:bg-muted"
          aria-label="Close"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M4 4l8 8M12 4l-8 8" />
          </svg>
        </DialogPrimitive.Close>
      </DialogPrimitive.Content>
    </DialogPortal>
  </DialogPrimitive.Root>
  );
}

/** Shows the section explainer when visiting a page for the first time. */
export function SectionExplainerGate() {
  const location = useLocation();
  const sectionId = getSectionForPath(location.pathname);
  const hasSeen = useTutorialStore((s) => {
    try {
      if (sectionId === 'dashboard') {
        return Boolean(s?.seenSections?.dashboard) || Number(s?.dashboardStep ?? 0) >= 3;
      }
      return Boolean(s?.seenSections?.[sectionId]);
    } catch {
      return false;
    }
  });

  if (!sectionId) return null;

  return (
    <SectionExplainer
      open={!hasSeen}
      onClose={() => {}}
      sectionId={sectionId}
    />
  );
}
