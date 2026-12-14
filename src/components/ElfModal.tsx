import { useEffect, useState } from 'react';
import { AlertTriangle, Check, ChevronLeft, ScrollText, X } from 'lucide-react';
import { FamilyMember, MAX_BUDGET_MXN } from '../config/familyMembers';
import { audioEngine } from '../services/audioEngine';
import { ElfAvatar } from './ElfAvatar';

interface ElfModalProps {
  member: FamilyMember;
  wishes: string[];
  score: number;
  isLeader: boolean;
  onClose: () => void;
  onSaveWishes: (elfId: string, nextWishes: string[]) => Promise<void>;
}

type ModalStep = 'CHOICE' | 'VIEW' | 'CONFIRM' | 'EDIT' | 'SAVED';

export function ElfModal({
  member,
  wishes,
  score,
  isLeader,
  onClose,
  onSaveWishes,
}: ElfModalProps) {
  const [step, setStep] = useState<ModalStep>('CHOICE');
  const [draft, setDraft] = useState<string[]>(() => [
    wishes[0] || '',
    wishes[1] || '',
    wishes[2] || '',
    wishes[3] || '',
  ]);
  const [isSaving, setIsSaving] = useState(false);

  // Cerrar con tecla Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleFieldChange = (index: number, value: string) => {
    setDraft((prev) => {
      const next = [...prev];
      next[index] = value;
      return next;
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await onSaveWishes(member.id, draft);
      audioEngine.playWishSaved();
      setStep('SAVED');
    } finally {
      setIsSaving(false);
    }
  };

  const nonEmptyWishes = wishes.filter((w) => w.trim().length > 0);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="elf-modal-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#060E1A]/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative flex max-h-[90dvh] w-full flex-col overflow-hidden rounded-t-3xl border border-[#E5D3B3]/40 bg-[#FAF5EC] text-[#241914] shadow-[0_24px_60px_rgba(0,0,0,0.65)] sm:max-w-md sm:rounded-3xl">
        {/* Indicador táctil móvil */}
        <div className="mx-auto mt-2.5 h-1.5 w-11 rounded-full bg-[#D9C7AA] sm:hidden" />

        {/* Encabezado cálido festivo */}
        <div className="relative flex items-center gap-4 border-b border-[#E7DAC3] bg-[#16273F] px-5 pt-7 pb-5 text-[#FAF5EC]">
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana"
            className="absolute top-3 right-3 flex h-11 w-11 items-center justify-center rounded-full text-[#E5D9C3] transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-[#F4C95D]"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="shrink-0 pt-2">
            <ElfAvatar member={member} size="md" showHat isLeader={isLeader} />
          </div>

          <div className="min-w-0 pr-8">
            <h2
              id="elf-modal-title"
              className="font-display truncate text-2xl font-bold text-[#FAF5EC]"
            >
              {member.name}
            </h2>
            <p className="mt-1 text-sm text-[#D9CDB8]">
              {nonEmptyWishes.length > 0
                ? `${nonEmptyWishes.length} ${nonEmptyWishes.length === 1 ? 'deseo escrito' : 'deseos escritos'}`
                : 'Carta aún sin escribir'}
              {score > 0 && (
                <>
                  <span aria-hidden="true"> · </span>
                  <span className="font-mono tabular-nums font-semibold text-[#F4C95D]">
                    {score} pts
                  </span>
                </>
              )}
            </p>
          </div>
        </div>

        {/* Contenido dinámico según paso */}
        <div className="overflow-y-auto px-5 py-6">
          {step === 'CHOICE' && (
            <div className="space-y-3.5">
              <p className="text-sm leading-relaxed text-[#5C4A3D]">
                ¿Quieres consultar las ideas de regalo de <strong>{member.name}</strong> o escribir su carta para el intercambio?
              </p>

              <button
                type="button"
                onClick={() => setStep('VIEW')}
                className="flex min-h-[56px] w-full items-center justify-center gap-2.5 rounded-2xl bg-[#1E6B45] px-5 py-3.5 text-base font-semibold text-[#FAF5EC] shadow-sm transition-transform hover:bg-[#185939] active:scale-[0.98]"
              >
                <span>👀 Ver lista de deseos</span>
              </button>

              <button
                type="button"
                onClick={() => setStep('CONFIRM')}
                className="flex min-h-[56px] w-full items-center justify-center gap-2.5 rounded-2xl bg-[#C62828] px-5 py-3.5 text-base font-semibold text-[#FAF5EC] shadow-sm transition-transform hover:bg-[#AA2020] active:scale-[0.98]"
              >
                <span>🙋‍♂️ ¡Soy yo! (Editar mis deseos)</span>
              </button>
            </div>
          )}

          {step === 'VIEW' && (
            <div className="space-y-5">
              <button
                type="button"
                onClick={() => setStep('CHOICE')}
                className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-[#6E5644] hover:text-[#241914]"
              >
                <ChevronLeft className="h-4 w-4" />
                Volver
              </button>

              {nonEmptyWishes.length > 0 ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-xl font-bold text-[#241914]">
                      Carta de {member.name}
                    </h3>
                    <span className="text-xs font-medium text-[#7A6453]">
                      Máximo ${MAX_BUDGET_MXN} MXN
                    </span>
                  </div>

                  <ol className="divide-y divide-[#E7DAC3] rounded-2xl border border-[#E5D5BA] bg-white/85 px-4">
                    {nonEmptyWishes.map((wish, index) => (
                      <li
                        key={index}
                        className="flex items-start gap-3 py-3.5 text-[15px] leading-relaxed text-[#241914]"
                      >
                        <span className="font-mono tabular-nums mt-0.5 text-sm font-bold text-[#C62828]">
                          0{index + 1}.
                        </span>
                        <span className="break-words">{wish}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              ) : (
                <div className="rounded-2xl border border-[#E5D5BA] bg-white/75 px-5 py-8 text-center">
                  <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#F4E6CE] text-[#9E5B24]">
                    <ScrollText className="h-6 w-6" />
                  </div>
                  <p className="font-display text-lg font-bold text-[#241914]">
                    Este duende aún no escribe su carta a Santa
                  </p>
                  <p className="mt-1.5 text-sm text-[#6E5644]">
                    Cuando {member.name} agregue sus ideas de hasta ${MAX_BUDGET_MXN} MXN aparecerán aquí.
                  </p>
                </div>
              )}

              <button
                type="button"
                onClick={onClose}
                className="flex min-h-[48px] w-full items-center justify-center rounded-2xl border border-[#D8C5A5] bg-white px-4 py-3 text-sm font-semibold text-[#241914] transition-colors hover:bg-[#F3E9D8]"
              >
                Cerrar
              </button>
            </div>
          )}

          {step === 'CONFIRM' && (
            <div className="space-y-5 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FCE9C8] text-2xl">
                🎅
              </div>
              <div>
                <h3 className="font-display text-2xl font-bold text-[#241914]">
                  ¿Confirmas que eres {member.name}?
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#6E5644]">
                  Así evitamos editar por accidente la carta de otro integrante de la familia.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setStep('CHOICE')}
                  className="flex min-h-[48px] items-center justify-center rounded-2xl border border-[#D8C5A5] bg-white px-4 py-3 text-sm font-semibold text-[#3C2C21] hover:bg-[#F3E9D8]"
                >
                  No, volver
                </button>
                <button
                  type="button"
                  onClick={() => setStep('EDIT')}
                  className="flex min-h-[48px] items-center justify-center rounded-2xl bg-[#1E6B45] px-4 py-3 text-sm font-semibold text-white hover:bg-[#175536]"
                >
                  Sí, soy {member.name}
                </button>
              </div>
            </div>
          )}

          {step === 'EDIT' && (
            <form onSubmit={handleSave} className="space-y-4">
              {/* Aviso destacado en amarillo/rojo sobre presupuesto máximo */}
              <div className="flex items-start gap-3 rounded-2xl border border-[#DC2626]/35 bg-[#FEF3C7] px-4 py-3 text-[#991B1B]">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#DC2626]" />
                <p className="text-sm font-bold leading-snug">
                  Recuerda: tus opciones deben ser de máximo ${MAX_BUDGET_MXN} MXN
                </p>
              </div>

              <div className="space-y-3">
                {[0, 1, 2, 3].map((idx) => (
                  <div key={idx}>
                    <label
                      htmlFor={`wish-option-${idx}`}
                      className="mb-1 block text-xs font-semibold text-[#5C4A3D]"
                    >
                      Opción {idx + 1} {idx === 0 ? '' : '(opcional)'}
                    </label>
                    <input
                      id={`wish-option-${idx}`}
                      type="text"
                      maxLength={140}
                      value={draft[idx]}
                      onChange={(e) => handleFieldChange(idx, e.target.value)}
                      placeholder={
                        idx === 0
                          ? 'Ej. Taza navideña grande o termo para café'
                          : idx === 1
                            ? 'Ej. Calcetines calientitos o bufanda'
                            : idx === 2
                              ? 'Ej. Chocolates favoritos o vela aromática'
                              : 'Ej. Otra idea sencilla de hasta $200 MXN'
                      }
                      className="min-h-[46px] w-full rounded-xl border border-[#D7C4A4] bg-white px-3.5 py-2.5 text-[15px] text-[#241914] placeholder:text-[#9A8573] focus:border-[#1E6B45] focus:ring-2 focus:ring-[#1E6B45]/20 focus:outline-none"
                    />
                  </div>
                ))}
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStep('CHOICE')}
                  className="flex min-h-[50px] items-center justify-center rounded-2xl border border-[#D8C5A5] bg-white px-4 text-sm font-semibold text-[#3C2C21] hover:bg-[#F3E9D8]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="flex min-h-[50px] flex-1 items-center justify-center rounded-2xl bg-[#C62828] px-5 text-base font-semibold text-white shadow-sm transition-transform hover:bg-[#A91F1F] active:scale-[0.98] disabled:opacity-60"
                >
                  {isSaving ? 'Guardando...' : 'Guardar mi carta'}
                </button>
              </div>
            </form>
          )}

          {step === 'SAVED' && (
            <div className="space-y-5 py-3 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#D8F3E5] text-[#1E6B45]">
                <Check className="h-7 w-7" />
              </div>
              <div>
                <h3 className="font-display text-2xl font-bold text-[#241914]">
                  ¡Carta guardada!
                </h3>
                <p className="mt-1.5 text-sm text-[#5C4A3D]">
                  Las opciones de <strong>{member.name}</strong> ya están listas para la familia.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="flex min-h-[48px] w-full items-center justify-center rounded-2xl bg-[#1E6B45] px-5 text-sm font-semibold text-white hover:bg-[#175536]"
              >
                Volver a la aldea
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
