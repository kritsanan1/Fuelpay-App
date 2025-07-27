import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useState, useEffect } from 'react';
import { supabase } from '@/src/lib/supabase';
import { stripeProducts, StripeProduct } from '@/src/stripe-config';
import { User } from '@supabase/supabase-js';
import { ShoppingCart, CreditCard } from 'lucide-react-native';

export default function ProductsScreen() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [checkoutLoading, setCheckoutLoading] = useState<string | null>(null);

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

  const handlePurchase = async (product: StripeProduct) => {
    if (!user) {
      Alert.alert('Authentication Required', 'Please log in to purchase products.');
      return;
    }

    setCheckoutLoading(product.id);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session?.access_token) {
        Alert.alert('Authentication Error', 'Please log in again.');
        return;
      }

      const apiUrl = `${process.env.EXPO_PUBLIC_SUPABASE_URL}/functions/v1/stripe-checkout`;
      
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          price_id: product.priceId,
          mode: product.mode,
          success_url: 'https://your-app.com/success',
          cancel_url: 'https://your-app.com/cancel',
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create checkout session');
      }

      if (data.url) {
        // In a real app, you would open this URL in a browser or WebView
        Alert.alert(
          'Checkout Ready',
          'Checkout session created successfully. In a production app, this would redirect to Stripe checkout.',
          [
            {
              text: 'OK',
              onPress: () => console.log('Checkout URL:', data.url),
            },
          ]
        );
      }
    } catch (error: any) {
      console.error('Checkout error:', error);
      Alert.alert('Checkout Error', error.message || 'Failed to start checkout process');
    } finally {
      setCheckoutLoading(null);
    }
  };

  const formatPrice = (product: StripeProduct) => {
    // This is a simplified price display - in a real app, you'd fetch actual prices from Stripe
    const prices: Record<string, string> = {
      'price_1RpTTLIDIYzg123NsphxMfZY': 'ฟรี',
      'price_1RpTQNIDIYzg123NvNyYDwvY': '฿20,000',
      'price_1RkLezIDIYzg123NeZDaQPed': '฿120,000',
      'price_1RkLe7IDIYzg123NGto6tdAX': '฿18,000',
    };
    return prices[product.priceId] || 'ติดต่อเรา';
  };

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
        <Text style={styles.title}>ผลิตภัณฑ์และบริการ</Text>
        <Text style={styles.subtitle}>
          เลือกแพ็กเกจที่เหมาะสมกับธุรกิจของคุณ
        </Text>
      </View>

      {!user && (
        <View style={styles.authNotice}>
          <Text style={styles.authNoticeText}>
            กรุณาเข้าสู่ระบบเพื่อซื้อผลิตภัณฑ์
          </Text>
        </View>
      )}

      <View style={styles.productsContainer}>
        {stripeProducts.map((product) => (
          <View key={product.id} style={styles.productCard}>
            <View style={styles.productHeader}>
              <Text style={styles.productName}>{product.name}</Text>
              <View style={styles.priceContainer}>
                <Text style={styles.price}>{formatPrice(product)}</Text>
                {product.mode === 'subscription' && (
                  <Text style={styles.priceNote}>/ ปี</Text>
                )}
              </View>
            </View>

            <Text style={styles.productDescription} numberOfLines={4}>
              {product.description}
            </Text>

            <View style={styles.productFooter}>
              <View style={styles.modeContainer}>
                <CreditCard size={16} color="#6B7280" />
                <Text style={styles.modeText}>
                  {product.mode === 'subscription' ? 'สมัครสมาชิก' : 'ซื้อครั้งเดียว'}
                </Text>
              </View>

              <TouchableOpacity
                style={[
                  styles.purchaseButton,
                  (!user || checkoutLoading === product.id) && styles.purchaseButtonDisabled
                ]}
                onPress={() => handlePurchase(product)}
                disabled={!user || checkoutLoading === product.id}
              >
                <ShoppingCart size={16} color="#FFFFFF" />
                <Text style={styles.purchaseButtonText}>
                  {checkoutLoading === product.id ? 'กำลังดำเนินการ...' : 'ซื้อเลย'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </View>

      <View style={styles.supportSection}>
        <Text style={styles.supportTitle}>ต้องการความช่วยเหลือ?</Text>
        <Text style={styles.supportText}>
          ติดต่อทีมงานของเราเพื่อขอคำปรึกษา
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
  authNotice: {
    backgroundColor: '#FEF3C7',
    margin: 16,
    padding: 16,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#F59E0B',
  },
  authNoticeText: {
    fontSize: 16,
    color: '#92400E',
    textAlign: 'center',
  },
  productsContainer: {
    padding: 16,
  },
  productCard: {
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
  productHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  productName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    flex: 1,
    marginRight: 12,
  },
  priceContainer: {
    alignItems: 'flex-end',
  },
  price: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1E40AF',
  },
  priceNote: {
    fontSize: 12,
    color: '#6B7280',
  },
  productDescription: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
    marginBottom: 16,
  },
  productFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  modeText: {
    fontSize: 12,
    color: '#6B7280',
    marginLeft: 4,
  },
  purchaseButton: {
    backgroundColor: '#1E40AF',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  purchaseButtonDisabled: {
    backgroundColor: '#9CA3AF',
  },
  purchaseButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 4,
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