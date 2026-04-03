export interface ErrorResponse {
  status: number;
  message: string;
  timestamp: string;
}

export interface PageResponse<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  refresh_token?: string;
  token_type: string;
  expires_in: number;
}

export interface CategoriaRequest {
  nome: string;
  descricao?: string;
}

export interface CategoriaResponse {
  id: string;
  dataCriacao: string;
  nome: string;
  descricao?: string;
}

export interface ItemRequest {
  nome: string;
  descricao?: string;
  valor: number;
}

export interface ItemResponse {
  id: string;
  dataCriacao: string;
  nome: string;
  descricao?: string;
  valor: number;
}

export interface ItemDespesaRequest {
  itemId: string;
  unidades: number;
  valorPorUnidade: number;
}

export interface ItemDespesaResponse {
  id: string;
  dataCriacao: string;
  unidades: number;
  valorPorUnidade: number;
  item: ItemResponse;
}

export interface DespesaRequest {
  categoriaId: string;
  itens?: ItemDespesaRequest[];
}

export interface DespesaResponse {
  id: string;
  dataCriacao: string;
  valorTotal: number;
  categoria: CategoriaResponse;
  itens: ItemDespesaResponse[];
}

export interface AuthInfoResponse {
  authServerUrl: string;
  clientId: string;
  scopes: string[];
}
