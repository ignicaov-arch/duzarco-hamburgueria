import { CartItem, OrderCustomerInfo } from '../../../shared/catalog/catalog.types';
import { formatBRL } from '../../../shared/catalog/pricing.rules';
import { STORE_INFO } from '../../../shared/catalog/store.config';

export function buildOrderWhatsAppText(
  orderCode: string,
  items: CartItem[],
  customer: OrderCustomerInfo,
  totalCents: number
): string {
  const lines: string[] = [
    `*PEDIDO ${orderCode} | ${STORE_INFO.brandName.toUpperCase()}*`,
    `*Cliente:* ${customer.name.trim()}`,
    `*Telefone:* ${customer.phone.trim()}`,
    `*Tipo:* ${customer.orderType === 'delivery' ? 'Delivery (Entrega Grátis)' : 'Retirada no Balcão'}`
  ];

  if (customer.orderType === 'delivery' && customer.address) {
    lines.push(
      `*Endereço:* ${customer.address.street}, ${customer.address.number}`,
      `*Bairro:* ${customer.address.neighborhood} (Arcos - MG)`
    );
    if (customer.address.complement) lines.push(`*Complemento:* ${customer.address.complement}`);
    if (customer.address.reference) lines.push(`*Referência:* ${customer.address.reference}`);
  }

  lines.push('', '*ITENS DO PEDIDO:*');
  items.forEach((item, index) => {
    const opt = item.selectedOption ? ` (${item.selectedOption})` : '';
    lines.push(`*${index + 1}. ${item.quantity}x ${item.productName}${opt}* - ${formatBRL(item.totalPriceInCents)}`);
    if (item.condimentChoice) lines.push(`   Molhos: ${item.condimentChoice}`);
    if (item.removedIngredients.length > 0) lines.push(`   Sem: ${item.removedIngredients.join(', ')}`);
    if (item.additions.length > 0) {
      const adds = item.additions.map(a => `${a.quantity}x ${a.name}`).join(', ');
      lines.push(`   Acréscimos: ${adds}`);
    }
    if (item.notes) lines.push(`   Obs: ${item.notes}`);
  });

  const paymentLabels = {
    pix: 'PIX',
    cartao: 'Cartão (Maquininha Débito/Crédito)',
    dinheiro: 'Dinheiro'
  };
  lines.push('', `*TOTAL:* ${formatBRL(totalCents)}`, `*Pagamento:* ${paymentLabels[customer.paymentMethod]}`);

  if (customer.paymentMethod === 'dinheiro' && customer.changeForInCents && customer.changeForInCents > totalCents) {
    const troco = customer.changeForInCents - totalCents;
    lines.push(`*Troco para:* ${formatBRL(customer.changeForInCents)} (Levar ${formatBRL(troco)})`);
  }

  return lines.join('\n');
}

export function buildOrderWhatsAppLink(
  orderCode: string,
  items: CartItem[],
  customer: OrderCustomerInfo,
  totalCents: number
): string {
  const msg = buildOrderWhatsAppText(orderCode, items, customer, totalCents);
  return `https://wa.me/${STORE_INFO.whatsappDigits}?text=${encodeURIComponent(msg)}`;
}
