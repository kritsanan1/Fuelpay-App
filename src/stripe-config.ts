export interface StripeProduct {
  id: string;
  priceId: string;
  name: string;
  description: string;
  mode: 'payment' | 'subscription';
}

export const stripeProducts: StripeProduct[] = [
  {
    id: 'prod_SkzS8ySE1uqvxT',
    priceId: 'price_1RpTTLIDIYzg123NsphxMfZY',
    name: 'ทดลองใช้ฟรี',
    description: 'FuelPay Crypto with Stripe - ลิขสิทธิ์ซอฟต์แวร์ (1 อำเภอ) บริหารปั๊มน้ำมันใน 1 อำเภอด้วย FuelPay Crypto รองรับคริปโต (Bitcoin, Ethereum, USDT) ผ่าน QR Code และบัตรเครดิต/เดบิตผ่าน Stripe จัดการสต็อกและยอดขายแบบเรียลไทม์ด้วยระบบ Blockchain ปลอดภัย ใช้งานง่าย ลิขสิทธิ์เริ่มต้น 18,000 บาท/ปี หรือซื้อขาด 120,000 บาท ทดลองฟรี 30 วัน! ติดต่อ support@fuelpaycrypto.com หรือโทร 062 414 8053',
    mode: 'subscription',
  },
  {
    id: 'prod_SkzPdKXOYKACp1',
    priceId: 'price_1RpTQNIDIYzg123NvNyYDwvY',
    name: 'ค่าธรรมเนียมเพิ่มเติม',
    description: 'ปรับแต่งระบบ: เริ่มต้น 20,000 บาทStripe: ~2.9% + 10 บาท/ธุรกรรม ฝึกอบรมหน้างาน: 5,000 บาท/ครั้ง',
    mode: 'subscription',
  },
  {
    id: 'prod_Sfh35smNZKGWdM',
    priceId: 'price_1RkLezIDIYzg123NeZDaQPed',
    name: 'FuelPay Crypto with Stripe (แพ็กเกจแบบซื้อขาด)',
    description: 'ราคา: 120,000 บาท (ครั้งเดียว)รวม:ใช้งานถาวร (ฟีเจอร์พื้นฐาน)ติดตั้งและฝึกอบรมเริ่มต้นสนับสนุนทางเทคนิค 1 ปี (ต่ออายุ 10,000 บาท/ปี)ตัวเลือกซื้ออัปเดตเพิ่มเหมาะสำหรับ: ธุรกิจที่ต้องการควบคุมระยะยาว',
    mode: 'payment',
  },
  {
    id: 'prod_Sfh2ENJwOLOkGR',
    priceId: 'price_1RkLe7IDIYzg123NGto6tdAX',
    name: 'FuelPay (1 อำเภอ)',
    description: 'ราคา: 18,000 บาท/ปี (1,500 บาท/เดือน)รวม:ฟีเจอร์ครบ: รับชำระคริปโต (BTC, ETH, USDT) ผ่าน QR Code และบัตรผ่าน Stripeจัดการสต็อก, ยอดขาย, ธุรกรรมแบบเรียลไทม์อัปเดตซอฟต์แวร์ฟรีสนับสนุนทางเทคนิค 24/7ฝึกอบรมออนไลน์ 1 ครั้งเหมาะสำหรับ: ปั๊มน้ำมันขนาดเล็กใน 1 อำเภอ',
    mode: 'payment',
  },
];