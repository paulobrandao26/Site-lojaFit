import { AnimatePresence, motion } from 'framer-motion'
import { MessageCircle, SendHorizontal, X } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { enviarMensagemChat, type MensagemChat } from '../data/api'

const LIMITE = 1000
const BOAS_VINDAS: MensagemChat = {
  papel: 'assistente',
  texto: 'Oi! Sou o assistente da Loja Fit. Como posso ajudar?',
}

export function ChatAssistente() {
  const [aberto, setAberto] = useState(false)
  const [mensagens, setMensagens] = useState<MensagemChat[]>([BOAS_VINDAS])
  const [texto, setTexto] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState('')
  const listaRef = useRef<HTMLDivElement>(null)
  const campoRef = useRef<HTMLTextAreaElement>(null)
  const botaoRef = useRef<HTMLButtonElement>(null)
  const travaRef = useRef(false)
  const { pathname } = useLocation()

  // No celular, carrinho e checkout têm barra fixa embaixo: sobe o botão.
  const temBarraEmbaixo = pathname === '/carrinho' || pathname === '/checkout'

  useEffect(() => {
    listaRef.current?.scrollTo({ top: listaRef.current.scrollHeight, behavior: 'smooth' })
  }, [mensagens, enviando, aberto])

  useEffect(() => {
    if (aberto) campoRef.current?.focus()
  }, [aberto])

  function fechar() {
    setAberto(false)
    botaoRef.current?.focus()
  }

  async function enviar(e?: FormEvent) {
    e?.preventDefault()
    const conteudo = texto.trim()
    // Trava síncrona: dois Enter rápidos não disparam duas requisições.
    if (!conteudo || travaRef.current) return
    travaRef.current = true

    // A saudação inicial é só da tela; não vai para o modelo.
    const historico = [...mensagens.slice(1), { papel: 'usuario' as const, texto: conteudo }]
    setMensagens([BOAS_VINDAS, ...historico])
    setTexto('')
    setErro('')
    setEnviando(true)
    try {
      const { resposta, produtos } = await enviarMensagemChat(historico)
      setMensagens((atual) => [...atual, { papel: 'assistente', texto: resposta, produtos }])
    } catch (falha) {
      // Devolve a mensagem ao campo para reenviar com um toque.
      setMensagens([BOAS_VINDAS, ...historico.slice(0, -1)])
      setTexto(conteudo)
      setErro(falha instanceof Error ? falha.message : 'Não foi possível enviar. Tente de novo.')
    } finally {
      travaRef.current = false
      setEnviando(false)
      campoRef.current?.focus()
    }
  }

  function aoTeclar(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      void enviar()
    }
    if (e.key === 'Escape') fechar()
  }

  const posicao = temBarraEmbaixo ? 'bottom-28 lg:bottom-6' : 'bottom-6'

  return (
    <>
      <AnimatePresence>
        {aberto && (
          <motion.section
            role="dialog"
            aria-label="Assistente da Loja Fit"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.18 }}
            onKeyDown={(e) => e.key === 'Escape' && fechar()}
            className={`fixed inset-x-3 z-50 flex max-h-[70vh] flex-col overflow-hidden rounded-xl border border-line bg-ground shadow-2xl sm:inset-x-auto sm:right-6 sm:w-[380px] ${
              temBarraEmbaixo ? 'bottom-44 lg:bottom-24' : 'bottom-24'
            }`}
          >
            <header className="flex items-center justify-between border-b border-line bg-surface px-4 py-3">
              <div>
                <p className="font-rotulo text-[13px] text-ink">Assistente Loja Fit</p>
                <p className="text-[12px] text-muted">Respostas geradas por IA</p>
              </div>
              <button
                type="button"
                onClick={fechar}
                aria-label="Fechar conversa"
                className="grid h-11 w-11 place-items-center rounded-md text-muted transition-colors hover:bg-ground hover:text-ink"
              >
                <X aria-hidden="true" className="h-5 w-5" />
              </button>
            </header>

            <div ref={listaRef} aria-live="polite" className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
              {mensagens.map((m, i) => (
                <div key={i} className={m.papel === 'usuario' ? 'flex flex-col items-end' : 'flex flex-col items-start'}>
                  <p
                    className={`max-w-[85%] whitespace-pre-wrap rounded-lg px-3 py-2 text-[14px] leading-relaxed ${
                      m.papel === 'usuario' ? 'bg-plate text-onplate' : 'bg-surface text-ink'
                    }`}
                  >
                    {m.texto}
                  </p>
                  {m.produtos && m.produtos.length > 0 && (
                    <div className="mt-2 flex max-w-[85%] flex-wrap gap-2">
                      {m.produtos.map((p) => (
                        <Link
                          key={p.id}
                          to={`/produtos/${p.id}`}
                          className="inline-flex min-h-11 items-center rounded-md border border-line px-3 text-[13px] font-semibold text-ink transition-colors hover:border-ink"
                        >
                          Ver {p.nome}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              {enviando && (
                <p className="w-fit rounded-lg bg-surface px-3 py-2 text-[14px] text-muted">Digitando…</p>
              )}
              {erro && (
                <div role="alert" className="rounded-lg border border-danger/40 px-3 py-2 text-[13px] text-danger">
                  {erro}{' '}
                  <button type="button" onClick={() => void enviar()} className="font-semibold underline">
                    Tentar de novo
                  </button>
                </div>
              )}
            </div>

            <form onSubmit={enviar} className="flex items-end gap-2 border-t border-line p-3">
              <label htmlFor="chat-mensagem" className="sr-only">
                Sua mensagem
              </label>
              <textarea
                id="chat-mensagem"
                ref={campoRef}
                value={texto}
                onChange={(e) => setTexto(e.target.value.slice(0, LIMITE))}
                onKeyDown={aoTeclar}
                rows={1}
                maxLength={LIMITE}
                placeholder="Escreva sua dúvida…"
                className="max-h-28 min-h-11 flex-1 resize-none rounded-md border border-line bg-ground px-3 py-2.5 text-[14px] text-ink outline-none placeholder:text-muted focus:border-ink"
              />
              <button
                type="submit"
                disabled={!texto.trim() || enviando}
                aria-label="Enviar mensagem"
                className="grid h-11 w-11 shrink-0 place-items-center rounded-md bg-plate text-onplate transition-colors hover:bg-plate-dark disabled:cursor-not-allowed disabled:opacity-40"
              >
                <SendHorizontal aria-hidden="true" className="h-5 w-5" />
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      <button
        ref={botaoRef}
        type="button"
        onClick={() => (aberto ? fechar() : setAberto(true))}
        aria-expanded={aberto}
        aria-label={aberto ? 'Fechar assistente' : 'Abrir assistente da loja'}
        className={`fixed right-4 z-50 grid h-16 w-16 place-items-center rounded-full bg-[#84cc16] text-[#09090b] shadow-xl ring-4 ring-[#84cc16]/30 transition-[background-color,transform] hover:scale-105 hover:bg-[#a3e635] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink sm:right-6 ${posicao}`}
      >
        {/* Pulso curto ao abrir a página para chamar atenção (some com "reduzir movimento") */}
        {!aberto && (
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full bg-[#84cc16] motion-safe:animate-ping"
            style={{ animationIterationCount: 3 }}
          />
        )}
        {aberto ? (
          <X aria-hidden="true" className="relative h-7 w-7" />
        ) : (
          <MessageCircle aria-hidden="true" className="relative h-7 w-7" strokeWidth={2.25} />
        )}
      </button>
    </>
  )
}
