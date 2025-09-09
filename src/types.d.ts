export interface ServerToClientEvents {
  'server:login_ok': () => void
  'server:error_login': () => void
  'server:message': (msg: string, user: string) => void
  'server:user_dis': (user: string) => void
  'server:user_con': (user: string) => void
  'server:list': (users: Array) => void
}

export interface ClientToServerEvents {
  'user:login': (user: string) => void
  'user:message': (msg: string) => void
  'user:list': () => void
  'user:logout': () => void
}

export interface InterServerEvents {}

export interface SocketData {}

export interface Auth {
  username: string
}
