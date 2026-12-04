import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  Clock,
  Globe,
  Loader2,
  Plus,
  Power,
  Radio,
  ShieldAlert,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { ThroughputChart } from './components/ThroughputChart';
import {
  EXTRA_SESSION_SECONDS,
  INITIAL_SESSION_SECONDS,
  NETWORK_PAYLOADS,
  VPN_SERVERS,
} from './data/vpnData';

type ConnectionState = 'disconnected' | 'connecting' | 'connected';

interface ThroughputSample {
  down: number;
  up: number;
}

const SAMPLE_HISTORY_LENGTH = 24;

function createEmptyHistory(): ThroughputSample[] {
  return Array.from({ length: SAMPLE_HISTORY_LENGTH }, () => ({ down: 0, up: 0 }));
}

function formatTime(secs: number): string {
  const safeSecs = Math.max(0, Math.floor(secs));
  const h = String(Math.floor(safeSecs / 3600)).padStart(2, '0');
  const m = String(Math.floor((safeSecs % 3600) / 60)).padStart(2, '0');
  const s = String(safeSecs % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

export default function App() {
  const [connectionState, setConnectionState] = useState<ConnectionState>('disconnected');
  const [selectedServerIp, setSelectedServerIp] = useState<string>(VPN_SERVERS[0].ip);
  const [selectedPayloadId, setSelectedPayloadId] = useState<string>(NETWORK_PAYLOADS[0].id);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(INITIAL_SESSION_SECONDS);
  const [downSpeedKbps, setDownSpeedKbps] = useState<number>(0);
  const [upSpeedKbps, setUpSpeedKbps] = useState<number>(0);
  const [totalTransferredMb, setTotalTransferredMb] = useState<number>(0);
  const [samples, setSamples] = useState<ThroughputSample[]>(createEmptyHistory);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const connectTimeoutRef = useRef<number | null>(null);
  const feedbackTimeoutRef = useRef<number | null>(null);

  const selectedServer = useMemo(
    () => VPN_SERVERS.find((s) => s.ip === selectedServerIp) ?? VPN_SERVERS[0],
    [selectedServerIp],
  );

  const selectedPayload = useMemo(
    () => NETWORK_PAYLOADS.find((p) => p.id === selectedPayloadId) ?? NETWORK_PAYLOADS[0],
    [selectedPayloadId],
  );

  const isConnected = connectionState === 'connected';
  const isConnecting = connectionState === 'connecting';

  const showFeedback = useCallback((msg: string) => {
    setFeedbackMessage(msg);
    if (feedbackTimeoutRef.current !== null) {
      window.clearTimeout(feedbackTimeoutRef.current);
    }
    feedbackTimeoutRef.current = window.setTimeout(() => {
      setFeedbackMessage(null);
    }, 2600);
  }, []);

  const clearPendingConnection = useCallback(() => {
    if (connectTimeoutRef.current !== null) {
      window.clearTimeout(connectTimeoutRef.current);
      connectTimeoutRef.current = null;
    }
  }, []);

  const disconnect = useCallback(() => {
    clearPendingConnection();
    setConnectionState('disconnected');
    setDownSpeedKbps(0);
    setUpSpeedKbps(0);
    setSamples(createEmptyHistory());
  }, [clearPendingConnection]);

  const startConnection = useCallback(() => {
    clearPendingConnection();
    if (remainingSeconds <= 0) {
      showFeedback('Tiempo agotado. Agrega + 2 Horas para conectar.');
      return;
    }
    setConnectionState('connecting');
    setDownSpeedKbps(0);
    setUpSpeedKbps(0);

    connectTimeoutRef.current = window.setTimeout(() => {
      setConnectionState('connected');
      connectTimeoutRef.current = null;
    }, 1300);
  }, [clearPendingConnection, remainingSeconds, showFeedback]);

  const handlePowerClick = () => {
    if (isConnected || isConnecting) {
      disconnect();
    } else {
      startConnection();
    }
  };

  const handleServerChange = (newIp: string) => {
    if (newIp === selectedServerIp) return;
    setSelectedServerIp(newIp);
    if (isConnected || isConnecting) {
      startConnection();
    }
  };

  const handlePayloadChange = (newPayloadId: string) => {
    if (newPayloadId === selectedPayloadId) return;
    setSelectedPayloadId(newPayloadId);
    if (isConnected || isConnecting) {
      startConnection();
    }
  };

  const handleAddTime = () => {
    setRemainingSeconds((prev) => prev + EXTRA_SESSION_SECONDS);
    showFeedback('+ 2 horas agregadas a tu sesión');
  };

  useEffect(() => {
    if (!isConnected) return;

    const tick = () => {
      const nextDown = Number((Math.random() * 850 + 120).toFixed(1));
      const nextUp = Number((Math.random() * 240 + 30).toFixed(1));

      setDownSpeedKbps(nextDown);
      setUpSpeedKbps(nextUp);
      setTotalTransferredMb((prev) => prev + (nextDown + nextUp) / 1024);
      setSamples((prev) => [...prev.slice(1), { down: nextDown, up: nextUp }]);

      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          disconnect();
          showFeedback('Sesión finalizada. Pulsa + 2 Horas para reconectar.');
          return 0;
        }
        return prev - 1;
      });
    };

    tick();
    const intervalId = window.setInterval(tick, 1000);
    return () => window.clearInterval(intervalId);
  }, [isConnected, disconnect, showFeedback]);

  useEffect(() => {
    return () => {
      clearPendingConnection();
      if (feedbackTimeoutRef.current !== null) {
        window.clearTimeout(feedbackTimeoutRef.current);
      }
    };
  }, [clearPendingConnection]);

  const statusConfig = useMemo(() => {
    if (isConnected) {
      return {
        label: 'CONECTADO',
        textClass: 'text-[#00e676]',
        icon: <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />,
      };
    }
    if (isConnecting) {
      return {
        label: 'CONECTANDO...',
        textClass: 'text-[#ff6b00]',
        icon: <Loader2 className="w-4 h-4 shrink-0 animate-spin" aria-hidden="true" />,
      };
    }
    return {
      label: 'DESCONECTADO',
      textClass: 'text-[#ff6b00]',
      icon: <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />,
    };
  }, [isConnected, isConnecting]);

  return (
    <div className="min-h-screen bg-[#090d14] text-[#f4f6f9] flex flex-col">
      {/* Top Bar */}
      <header className="w-full border-b border-[#1e2430] bg-[#0d1117]/90 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-8">
          <div className="flex items-center gap-2 whitespace-nowrap shrink-0">
            <Zap className="w-5 h-5 text-[#ff6b00]" aria-hidden="true" />
            <span className="text-lg font-extrabold tracking-tight text-white">
              Famana <span className="text-[#ff6b00]">Sv</span>
            </span>
          </div>

          <div className="hidden md:flex items-center gap-2 text-xs text-[#8b949e] whitespace-nowrap">
            <span>{selectedServer.name}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{selectedServer.ip}</span>
          </div>

          <div
            id="statusBadge"
            role="status"
            aria-live="polite"
            className={`inline-flex items-center gap-2 text-xs font-bold tracking-wide whitespace-nowrap shrink-0 ${statusConfig.textClass}`}
          >
            {statusConfig.icon}
            <span>{statusConfig.label}</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 lg:py-10 flex flex-col justify-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Left Column: Primary Focal Power Control & Session Timer */}
          <section className="lg:col-span-5 bg-[#131822] border border-[#242b36] rounded-3xl p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="flex items-center justify-between text-xs text-[#8b949e]">
              <span>Túnel cifrado</span>
              <span className="font-mono tabular-nums">{selectedServer.protocol}</span>
            </div>

            {/* Central Power Ring */}
            <div className="flex flex-col items-center justify-center py-2">
              <div
                id="powerRing"
                className={`w-48 h-48 rounded-full flex items-center justify-center transition-all duration-300 ${
                  isConnected
                    ? 'bg-[#00e676]/12 shadow-[0_0_48px_rgba(0,230,118,0.22)]'
                    : isConnecting
                      ? 'bg-[#ff6b00]/12 animate-ring-pulse'
                      : 'bg-[#ff6b00]/8'
                }`}
              >
                <button
                  id="powerBtn"
                  type="button"
                  onClick={handlePowerClick}
                  aria-pressed={isConnected}
                  className={`w-36 h-36 rounded-full border-0 text-white font-bold cursor-pointer flex flex-col items-center justify-center gap-1.5 transition-transform duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-4 ${
                    isConnected
                      ? 'bg-gradient-to-br from-[#00e676] to-[#00a854] shadow-[0_12px_28px_rgba(0,230,118,0.35)] focus-visible:outline-[#00e676]'
                      : 'bg-gradient-to-br from-[#ff7b1c] to-[#d95300] shadow-[0_12px_28px_rgba(255,107,0,0.38)] focus-visible:outline-[#ff6b00]'
                  }`}
                >
                  <Power className="w-8 h-8" aria-hidden="true" />
                  <span id="btnText" className="text-sm tracking-wide whitespace-nowrap">
                    {isConnected ? 'DESCONECTAR' : isConnecting ? 'CONECTANDO' : 'CONECTAR'}
                  </span>
                </button>
              </div>

              <div
                id="timerDisplay"
                className="mt-6 text-3xl sm:text-4xl font-bold font-mono tabular-nums tracking-wider text-white"
              >
                {formatTime(remainingSeconds)}
              </div>

              <p id="ipDisplay" className="mt-2 text-xs sm:text-sm text-[#8b949e] text-center">
                {isConnected ? (
                  <span>
                    IP Protegida:{' '}
                    <strong className="text-[#00e676] font-mono tabular-nums font-semibold">
                      {selectedServer.ip}
                    </strong>
                  </span>
                ) : isConnecting ? (
                  <span>Estableciendo túnel seguro con {selectedServer.flag} {selectedServer.ip}...</span>
                ) : (
                  <span>IP Actual: Expuesta (Sin protección)</span>
                )}
              </p>

              <div className="min-h-[20px] mt-2">
                {feedbackMessage && (
                  <p className="text-xs font-medium text-[#ff8c3a] text-center" role="status">
                    {feedbackMessage}
                  </p>
                )}
              </div>
            </div>

            {/* Session Time Action Bar */}
            <div className="pt-4 border-t border-[#242b36] flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-xs sm:text-sm text-[#9ca4b0]">
                <Clock className="w-4 h-4 text-[#8b949e] shrink-0" aria-hidden="true" />
                <span>Tiempo restante de sesión</span>
              </div>

              <button
                id="addTimeBtn"
                type="button"
                onClick={handleAddTime}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[#ff6b00] hover:bg-[#e56000] active:scale-[0.98] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff6b00]"
              >
                <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>2 Horas</span>
              </button>
            </div>
          </section>

          {/* Right Column: Selectors, Live Speed Stats & Quick Server Nodes */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            {/* Server & Operator Selectors */}
            <section className="bg-[#131822] border border-[#242b36] rounded-3xl p-5 sm:p-6 flex flex-col gap-4">
              <div>
                <label
                  htmlFor="serverSelect"
                  className="block text-xs font-medium text-[#8b949e] mb-1.5"
                >
                  Ubicación del Servidor
                </label>
                <div className="relative">
                  <Globe
                    className="w-4 h-4 text-[#8b949e] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <select
                    id="serverSelect"
                    value={selectedServerIp}
                    onChange={(e) => handleServerChange(e.target.value)}
                    className="w-full min-h-[46px] pl-10 pr-10 py-2.5 bg-[#0d1117] border border-[#2a323f] hover:border-[#3b4657] focus:border-[#ff6b00] rounded-xl text-sm font-semibold text-white appearance-none outline-none cursor-pointer transition-colors"
                  >
                    {VPN_SERVERS.map((server) => (
                      <option key={server.id} value={server.ip} className="bg-[#161b22] text-white">
                        {server.flag} {server.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="w-4 h-4 text-[#8b949e] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="payloadSelect"
                  className="block text-xs font-medium text-[#8b949e] mb-1.5"
                >
                  Ajuste de Red / Operador
                </label>
                <div className="relative">
                  <Radio
                    className="w-4 h-4 text-[#8b949e] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <select
                    id="payloadSelect"
                    value={selectedPayloadId}
                    onChange={(e) => handlePayloadChange(e.target.value)}
                    className="w-full min-h-[46px] pl-10 pr-10 py-2.5 bg-[#0d1117] border border-[#2a323f] hover:border-[#3b4657] focus:border-[#ff6b00] rounded-xl text-sm font-semibold text-white appearance-none outline-none cursor-pointer transition-colors"
                  >
                    {NETWORK_PAYLOADS.map((payload) => (
                      <option key={payload.id} value={payload.id} className="bg-[#161b22] text-white">
                        {payload.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="w-4 h-4 text-[#8b949e] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                </div>
                <p className="mt-1.5 text-xs text-[#8b949e]">
                  {selectedPayload.detail} · Puerto {selectedPayload.port}
                </p>
              </div>
            </section>

            {/* Real-time Speeds & Live Chart */}
            <section className="bg-[#131822] border border-[#242b36] rounded-3xl p-5 sm:p-6 flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="pr-4 border-r border-[#242b36] flex flex-col gap-1">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8b949e]">
                    <ArrowDown className="w-3.5 h-3.5 text-[#00e676]" aria-hidden="true" />
                    Descarga
                  </span>
                  <span
                    id="downSpeed"
                    className="text-xl sm:text-2xl font-bold font-mono tabular-nums text-white"
                  >
                    {downSpeedKbps.toFixed(1)} KB/s
                  </span>
                </div>

                <div className="pl-2 flex flex-col gap-1">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8b949e]">
                    <ArrowUp className="w-3.5 h-3.5 text-[#ff6b00]" aria-hidden="true" />
                    Subida
                  </span>
                  <span
                    id="upSpeed"
                    className="text-xl sm:text-2xl font-bold font-mono tabular-nums text-white"
                  >
                    {upSpeedKbps.toFixed(1)} KB/s
                  </span>
                </div>
              </div>

              <ThroughputChart samples={samples} isConnected={isConnected} />

              <div className="flex items-center justify-between text-xs text-[#8b949e]">
                <span>Datos transferidos en sesión</span>
                <span className="font-mono tabular-nums font-semibold text-[#d0d7de]">
                  {totalTransferredMb.toFixed(2)} MB
                </span>
              </div>
            </section>

            {/* Interactive Quick Server Nodes */}
            <section className="bg-[#131822] border border-[#242b36] rounded-3xl p-5 sm:p-6">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-semibold text-white">Nodos disponibles</h2>
                <span className="text-xs text-[#8b949e] font-mono tabular-nums">
                  {VPN_SERVERS.length} servidores
                </span>
              </div>

              <div className="divide-y divide-[#202733]">
                {VPN_SERVERS.map((server) => {
                  const isActive = server.ip === selectedServerIp;
                  return (
                    <button
                      key={server.id}
                      type="button"
                      onClick={() => handleServerChange(server.ip)}
                      className={`w-full min-h-[52px] py-3 px-3 -mx-3 rounded-xl flex items-center justify-between gap-4 text-left cursor-pointer transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#ff6b00] ${
                        isActive ? 'bg-[#1c2331]' : 'hover:bg-[#181e2a]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="text-lg shrink-0" aria-hidden="true">
                          {server.flag}
                        </span>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-white truncate">
                            {server.name}
                          </div>
                          <div className="text-xs text-[#8b949e] truncate">
                            <span className="font-mono tabular-nums">{server.ip}</span>
                            <span className="mx-1.5" aria-hidden="true">·</span>
                            <span>{server.protocol}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-xs font-mono tabular-nums text-[#8b949e]">
                          {server.pingMs} ms
                        </span>
                        <span
                          className={`text-xs font-semibold whitespace-nowrap ${
                            isActive
                              ? isConnected
                                ? 'text-[#00e676]'
                                : 'text-[#ff6b00]'
                              : 'text-[#6e7784]'
                          }`}
                        >
                          {isActive ? 'Activo' : 'Elegir'}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
