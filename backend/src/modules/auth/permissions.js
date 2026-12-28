const stock=['product','edit','adjust','archive','supplier','purchase']
const counter=['sale','customer','repayment']
const books=['expense','debt','repayment','supplierPayment','reverse']
const all=[...new Set([...stock,...counter,...books])]
export const roles={owner:[...all,'transfer'],admin:all,manager:all,accountant:books,cashier:counter,inventory:stock,viewer:[]}
export const finance=u=>['owner','admin','manager','accountant'].includes(u.role)
