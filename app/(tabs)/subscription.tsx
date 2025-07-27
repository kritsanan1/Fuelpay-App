import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useState, useEffect } from 'react';
import { supabase } from '@/src/lib/supabase';
import { stripeProducts } from '@/src/stripe-config';
import { User } from '@supabase/supabase-js';
import { CreditCard, Calendar, CircleCheck as CheckCircle, Circle as XCircle } from 'lucide-react-native';

interface SubscriptionData {
  customer_id: string;
  subscription_id: string | null;
  subscription_status: string;
  price_id: string | null;
  current_period_start: number | null;
  current_period_end: number | null;
  cancel_at_period_end: boolean;
  payment_method_brand: string | null;
  payment_method_last4: string | null;
}

export default function SubscriptionScreen() {
  const [user, setUser] = useState<User | null>(null);
  const [subscription, setSubscription] = useState<SubscriptionData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getUser();
  }, []);

  useEffect(() => {
    if (user) {
      getSubscription();
    }
  }, [user]);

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

  async function getSubscription() {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('stripe_user_subscriptions')
        .select('*')
        .maybeSingle();

      if (error) {
        console.error('Error fetching subscription:', error);
        return;
      }

      setSubscription(data);
    } catch (error) {
      console.error('Error fetching subscription:', error);
    }
  }

  const getProductName = (priceId: string | null) => {
    if (!priceId) return 'ไม่ทราบ';
    const product = stripeProducts.find(p => p.priceId === priceId);
    return product?.name || 'ไม่ทราบ';
  };

  const formatDate = (timestamp: number | null) => {
    if (!timestamp) return 'ไม่ทราบ';
    return new Date(timestamp * 1000).toLocaleDateString('th-TH', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return '#10B981';
      case 'trialing':
        return '#3B82F6';
      case 'past_due':
        return '#F59E0B';
      case 'canceled':
      case 'unpaid':
        return '#EF4444';
      default:
        return '#6B7280';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'active':
        return 'ใช้งานอยู่';
      case 'trialing':
        return 'ทดลองใช้';
      case 'past_due':
        return 'ค้างชำระ';
      case 'canceled':
        return 'ยกเลิกแล้ว';
      case 'unpaid':
        return 'ไม่ได้ชำระ';
      case 'not_started':
        return 'ยังไม่เริ่มต้น';
      default:
        return status;
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  if (!user) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>สถานะการสมัครสมาชิก</Text>
        </View>
        <View style={styles.authSection}>
          <Text style={styles.authTitle}>กรุณาเข้าสู่ระบบ</Text>
          <Text style={styles.authDescription}>
            เข้าสู่ระบบเพื่อดูสถานะการสมัครสมาชิกของคุณ
          </Text>
        </View>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>สถานะการสมัครสมาชิก</Text>
        <Text style={styles.subtitle}>
          จัดการและติดตามการสมัครสมาชิกของคุณ
        </Text>
      </View>

      {subscription ? (
        <View style={styles.subscriptionContainer}>
          <View style={styles.statusCard}>
            <View style={styles.statusHeader}>
              <View style={styles.statusIndicator}>
                {subscription.subscription_status === 'active' || subscription.subscription_status === 'trialing' ? (
                  <CheckCircle size={24} color={getStatusColor(subscription.subscription_status)} />
                ) : (
                  <XCircle size={24} color={getStatusColor(subscription.subscription_status)} />
                )}
                <Text style={[styles.statusText, { color: getStatusColor(subscription.subscription_status) }]}>
                  {getStatusText(subscription.subscription_status)}
                </Text>
              </View>
            </View>

            <View style={styles.subscriptionDetails}>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>แพ็กเกจ:</Text>
                <Text style={styles.detailValue}>
                  {getProductName(subscription.price_id)}
                </Text>
              </View>

              {subscription.current_period_start && (
                <View style={styles.detailRow}>
                  <Calendar size={16} color="#6B7280" />
                  <Text style={styles.detailLabel}>เริ่มต้น:</Text>
                  <Text style={styles.detailValue}>
                    {formatDate(subscription.current_period_start)}
                  </Text>
                </View>
              )}

              {subscription.current_period_end && (
                <View style={styles.detailRow}>
                  <Calendar size={16} color="#6B7280" />
                  <Text style={styles.detailLabel}>สิ้นสุด:</Text>
                  <Text style={styles.detailValue}>
                    {formatDate(subscription.current_period_end)}
                  </Text>
                </View>
              )}

              {subscription.payment_method_brand && subscription.payment_method_last4 && (
                <View style={styles.detailRow}>
                  <CreditCard size={16} color="#6B7280" />
                  <Text style={styles.detailLabel}>วิธีชำระ:</Text>
                  <Text style={styles.detailValue}>
                    {subscription.payment_method_brand.toUpperCase()} ****{subscription.payment_method_last4}
                  </Text>
                </View>
              )}

              {subscription.cancel_at_period_end && (
                <View style={styles.cancelNotice}>
                  <Text style={styles.cancelNoticeText}>
                    การสมัครสมาชิกจะสิ้นสุดเมื่อครบรอบการชำระเงิน
                  </Text>
                </View>
              )}
            </View>
          </View>

          <View style={styles.actionsSection}>
            <Text style={styles.actionsSectionTitle}>การจัดการ</Text>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => Alert.alert('ข้อมูล', 'ฟีเจอร์นี้จะพร้อมใช้งานในเร็วๆ นี้')}
            >
              <Text style={styles.actionButtonText}>จัดการการสมัครสมาชิก</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <View style={styles.noSubscriptionContainer}>
          <View style={styles.noSubscriptionCard}>
            <Text style={styles.noSubscriptionTitle}>ยังไม่มีการสมัครสมาชิก</Text>
            <Text style={styles.noSubscriptionDescription}>
              คุณยังไม่มีการสมัครสมาชิกใดๆ เลือกแพ็กเกจที่เหมาะสมกับคุณ
            </Text>
            <TouchableOpacity
              style={styles.browseProductsButton}
              onPress={() => Alert.alert('ข้อมูล', 'ไปที่หน้าผลิตภัณฑ์เพื่อเลือกแพ็กเกจ')}
            >
              <Text style={styles.browseProductsButtonText}>ดูผลิตภัณฑ์</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      <View style={styles.supportSection}>
        <Text style={styles.supportTitle}>ต้องการความช่วยเหลือ?</Text>
        <Text style={styles.supportText}>
          ติดต่อทีมงานของเราหากมีคำถามเกี่ยวกับการสมัครสมาชิก
        </Text>
        <Text style={styles.contactInfo}>
          📧 support@fuelpaycrypto.com
        </Text>
        <Text style={styles.contactInfo}>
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
  subscriptionContainer: {
    padding: 16,
  },
  statusCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statusHeader: {
    marginBottom: 16,
  },
  statusIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusText: {
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  subscriptionDetails: {
    gap: 12,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  detailLabel: {
    fontSize: 14,
    color: '#6B7280',
    minWidth: 60,
  },
  detailValue: {
    fontSize: 14,
    color: '#1F2937',
    fontWeight: '500',
    flex: 1,
  },
  cancelNotice: {
    backgroundColor: '#FEF3C7',
    padding: 12,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#F59E0B',
    marginTop: 8,
  },
  cancelNoticeText: {
    fontSize: 14,
    color: '#92400E',
  },
  actionsSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  actionsSectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 12,
  },
  actionButton: {
    backgroundColor: '#1E40AF',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  noSubscriptionContainer: {
    padding: 16,
  },
  noSubscriptionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  noSubscriptionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 8,
    textAlign: 'center',
  },
  noSubscriptionDescription: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 20,
  },
  browseProductsButton: {
    backgroundColor: '#1E40AF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  browseProductsButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  supportSection: {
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
  supportTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 8,
  },
  supportText: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 12,
  },
  contactInfo: {
    fontSize: 14,
    color: '#374151',
    marginBottom: 4,
  },
  loadingText: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 100,
  },
});