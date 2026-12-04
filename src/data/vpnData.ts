export interface VpnServer {
  id: string;
  ip: string;
  flag: string;
  name: string;
  region: string;
  pingMs: number;
  protocol: string;
}

export interface NetworkPayload {
  id: string;
  name: string;
  detail: string;
  port: number;
}

export const VPN_SERVERS: VpnServer[] = [
  {
    id: 'mx-vip',
    ip: '187.188.45.12',
    flag: '🇲🇽',
    name: 'México - Ciudad de México (VIP)',
    region: 'Norteamérica',
    pingMs: 28,
    protocol: 'WireGuard SSL',
  },
  {
    id: 'us-gaming',
    ip: '192.155.89.34',
    flag: '🇺🇸',
    name: 'Estados Unidos - Dallas (Gaming)',
    region: 'Norteamérica',
    pingMs: 42,
    protocol: 'WireGuard UDP',
  },
  {
    id: 'sv-core',
    ip: '200.45.12.98',
    flag: '🇸🇻',
    name: 'El Salvador - San Salvador',
    region: 'Centroamérica',
    pingMs: 19,
    protocol: 'V2Ray / SSH',
  },
  {
    id: 'ar-ba',
    ip: '181.115.20.4',
    flag: '🇦🇷',
    name: 'Argentina - Buenos Aires',
    region: 'Sudamérica',
    pingMs: 94,
    protocol: 'OpenVPN TCP',
  },
];

export const NETWORK_PAYLOADS: NetworkPayload[] = [
  {
    id: 'direct',
    name: 'Conexión Directa (WiFi / 5G)',
    detail: 'Túnel estándar sin proxy de operador',
    port: 443,
  },
  {
    id: 'telcel',
    name: 'México - Telcel / Movistar SSL',
    detail: 'Encapsulación SNI TLS 1.3',
    port: 443,
  },
  {
    id: 'claro',
    name: 'Centroamérica - Claro / Tigo HTTP',
    detail: 'Inyección de cabecera HTTP directa',
    port: 8080,
  },
  {
    id: 'personal',
    name: 'Sudamérica - Personal / Movistar',
    detail: 'Transporte WebSocket CDN',
    port: 80,
  },
];

export const INITIAL_SESSION_SECONDS = 7200; // 2 horas
export const EXTRA_SESSION_SECONDS = 7200; // + 2 horas
