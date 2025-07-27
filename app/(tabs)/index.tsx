import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useEffect, useState } from 'react';
import { supabase } from '@/src/lib/supabase';
import { User } from '@supabase/supabase-js';

export default function HomeScreen() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getUser();
  }, []);

  async function getUser() {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
    } catch (error) {
      console.error('Error fetching user:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>FuelPay Crypto</Text>
        <Text style={styles.subtitle}>
          ระบบบริหารปั๊มน้ำมันด้วยเทคโนโลยี Blockchain
        </Text>
      </View>

      {user ? (
        <View style={styles.welcomeSection}>
          <Text style={styles.welcomeText}>
            ยินดีต้อนรับ, {user.email}!
          </Text>
          <Text style={styles.description}>
            คุณสามารถเข้าถึงผลิตภัณฑ์และบริการของเราได้แล้ว
          </Text>
        </View>
      ) : (
        <View style={styles.authSection}>
          <Text style={styles.authTitle}>เข้าสู่ระบบเพื่อเริ่มต้นใช้งาน</Text>
          <Text style={styles.authDescription}>
            กรุณาเข้าสู่ระบบหรือสมัครสมาชิกเพื่อเข้าถึงผลิตภัณฑ์และบริการของเรา
          </Text>
        </View>
      )}

      <View style={styles.featuresSection}>
        <Text style={styles.sectionTitle}>คุณสมบัติหลัก</Text>
        
        <View style={styles.featureCard}>
          <Text style={styles.featureTitle}>รับชำระคริปโต</Text>
          <Text style={styles.featureDescription}>
            รองรับ Bitcoin, Ethereum, USDT ผ่าน QR Code
          </Text>
        </View>

        <View style={styles.featureCard}>
          <Text style={styles.featureTitle}>ระบบ Stripe</Text>
          <Text style={styles.featureDescription}>
            รับชำระผ่านบัตรเครดิต/เดบิตอย่างปลอดภัย
          </Text>
        </View>

        <View style={styles.featureCard}>
          <Text style={styles.featureTitle}>จัดการสต็อก</Text>
          <Text style={styles.featureDescription}>
            ติดตามสต็อกและยอดขายแบบเรียลไทม์
          </Text>
        </View>

        <View style={styles.featureCard}>
          <Text style={styles.featureTitle}>ความปลอดภัย</Text>
          <Text style={styles.featureDescription}>
            ระบบ Blockchain ที่ปลอดภัยและเชื่อถือได้
          </Text>
        </View>
      </View>

      <View style={styles.contactSection}>
        <Text style={styles.sectionTitle}>ติดต่อเรา</Text>
        <Text style={styles.contactText}>
          📧 support@fuelpaycrypto.com
        </Text>
        <Text style={styles.contactText}>
          📞 062 414 8053
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    backgroundColor: '#1E40AF',
    padding: 24,
    paddingTop: 60,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#E0E7FF',
    textAlign: 'center',
  },
  welcomeSection: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  welcomeText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
  },
  description: {
    fontSize: 16,
    color: '#6B7280',
  },
  authSection: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  authTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
  },
  authDescription: {
    fontSize: 16,
    color: '#6B7280',
  },
  featuresSection: {
    margin: 16,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 16,
  },
  featureCard: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  featureDescription: {
    fontSize: 14,
    color: '#6B7280',
  },
  contactSection: {
    margin: 16,
    marginBottom: 32,
  },
  contactText: {
    fontSize: 16,
    color: '#374151',
    marginBottom: 8,
  },
  loadingText: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
  },
});