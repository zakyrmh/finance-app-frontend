export type TransactionType = 'income' | 'expense' | 'transfer'

export type TransactionItemPayload = {
  item_name: string
  qty: number
  price: number
  is_split: boolean
  category_id: string
  debt_id?: string
}

export type CreateTransactionPayload = {
  type: TransactionType
  wallet_id: string
  to_wallet_id?: string
  description?: string
  items: TransactionItemPayload[]
}

export type UpdateTransactionPayload = {
  type: TransactionType
  wallet_id: string
  to_wallet_id?: string
  description?: string
  transaction_date: string
  items: TransactionItemPayload[]
}

export type TransactionItemDetail = {
  id: string
  transaction_id: string
  item_name: string
  qty: number
  price: number
  subtotal: number
  is_split: boolean
  category_id: string
  category_name: string
  category_type: TransactionType
  debt_id?: string | null
}

export type TransactionSummary = {
  id: string
  user_id: string
  type: TransactionType
  reference_code: string
  wallet_id: string
  to_wallet_id?: string
  total_amount: number
  personal_amount: number
  split_amount: number
  description?: string
  transaction_date?: string
  created_at: string
  category_id: null
}

export type TransactionDetail = TransactionSummary & {
  items: TransactionItemDetail[]
}

export type TransactionListResponse = {
  message: string
  page: number
  limit: number
  data: TransactionSummary[]
}

export type TransactionResponse = {
  message: string
  data: TransactionDetail
}