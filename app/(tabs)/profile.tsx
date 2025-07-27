import { View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { useState, useEffect } from 'react';
import { supabase } from '@/src/lib/supabase';
import { User } from '@supabase/supabase-js';
import { LogOut, Mail, Calendar, Settings } from 'lucide-react-native';
import { router } from 'expo-router';

export default function ProfileScreen() {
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

  const handleSignOut = async () => {
    Alert.alert(
      'ออกจากระบบ',
      'คุณต้องการออกจากระบบหรือไม่?',
      [
        {
          text: 'ยกเลิก',
          style: 'cancel',
        },
        {
          text: 'ออกจากระบบ',
          style: 'destructive',
          onPress: async () => {
            try {
              await supabase.auth.signOut();
              setUser(null);
              Alert.alert('สำเร็จ', 'ออกจากระบบเรียบร้อยแล้ว');
            } catch (error: any) {
              Alert.alert('ข้อผิดพลาด', error.message);
            }
          },
        },
      ]
    );
  };

  const handleSignIn = () => {
    router.push('/auth/login');
  };

  const handleSignUp = () => {
    router.push('/auth/signup');
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('th-TH', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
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
        <Text style={styles.title}>โปรไฟล์</Text>
        <Text style={styles.subtitle}>
          จัดการข้อมูลส่วนตัวและการตั้งค่า
        </Text>
      </View>

      {user ? (
        <View style={styles.profileContainer}>
          <View style={styles.userCard}>
            <View style={styles.userInfo}>
              <View style={styles.avatarContainer}>
                <Text style={styles.avatarText}>
                  {user.email?.charAt(0).toUpperCase() || 'U'}
                </Text>
              </View>
              <View style={styles.userDetails}>
                <Text style={styles.userName}>
                  {user.user_metadata?.full_name || 'ผู้ใช้งาน'}
                </Text>
                <View style={styles.userMetaRow}>
                  <Mail size={16} color="#6B7280" />
                  <Text style={styles.userEmail}>{user.email}</Text>
                </View>
                <View style={styles.userMetaRow}>
                  <Calendar size={16} color="#6B7280" />
                  <Text style={styles.userMeta}>
                    สมัครเมื่อ {formatDate(user.created_at)}
                  </Text>
                </View>
              </View>
            </View>
          </View>

          <View style={styles.actionsSection}>
            <Text style={styles.actionsSectionTitle}>การจัดการบัญชี</Text>
            
            <TouchableOpacity
              style={styles.actionItem}
              onPress={() => Alert.alert('ข้อมูล', 'ฟีเจอร์นี้จะพร้อมใช้งานในเร็วๆ นี้')}
            >
              <Settings size={20} color="#374151" />
              <Text style={styles.actionItemText}>ตั้งค่าบัญชี</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionItem, styles.signOutAction]}
              onPress={handleSignOut}
            >
              <LogOut size={20} color="#EF4444" />
              <Text style={[styles.actionItemText, styles.signOutText]}>
                ออกจากระบบ
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.infoSection}>
            <Text style={styles.infoTitle}>ข้อมูลบัญชี</Text>
            <View style={styles.infoCard}>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>ID ผู้ใช้:</Text>
                <Text style={styles.infoValue}>{user.id.substring(0, 8)}...</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>สถานะ:</Text>
                <Text style={[styles.infoValue, styles.statusActive]}>
                  ใช้งานอยู่
                </Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>อัปเดตล่าสุด:</Text>
                <Text style={styles.infoValue}>
                  {formatDate(user.updated_at || user.created_at)}
                </Text>
              </View>
            </View>
          </View>
        </View>
      ) : (
        <View style={styles.authContainer}>
          <View style={styles.authCard}>
            <Text style={styles.authTitle}>ยังไม่ได้เข้าสู่ระบบ</Text>
            <Text style={styles.authDescription}>
              เข้าสู่ระบบเพื่อเข้าถึงโปรไฟล์และฟีเจอร์ทั้งหมด
            </Text>
            
            <View style={styles.authButtons}>
              <TouchableOpacity
                style={styles.signInButton}
                onPress={handleSignIn}
              >
                <Text style={styles.signInButtonText}>เข้าสู่ระบบ</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.signUpButton}
                onPress={handleSignUp}
              >
                <Text style={styles.signUpButtonText}>สมัครสมาชิก</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}

      <View style={styles.supportSection}>
        <Text style={styles.supportTitle}>ต้องการความช่วยเหลือ?</Text>
        <Text style={styles.supportText}>
          ติดต่อทีมงานของเราหากมีคำถามหรือปัญหา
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
  profileContainer: {
    padding: 16,
  },
  userCard: {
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
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#1E40AF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  avatarText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  userDetails: {
    flex: 1,
  },
  userName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  userMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  userEmail: {
    fontSize: 14,
    color: '#6B7280',
    marginLeft: 6,
  },
  userMeta: {
    fontSize: 12,
    color: '#6B7280',
    marginLeft: 6,
  },
  actionsSection: {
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
  actionsSectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 16,
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginBottom: 8,
    backgroundColor: '#F9FAFB',
  },
  signOutAction: {
    backgroundColor: '#FEF2F2',
  },
  actionItemText: {
    fontSize: 16,
    color: '#374151',
    marginLeft: 12,
    fontWeight: '500',
  },
  signOutText: {
    color: '#EF4444',
  },
  infoSection: {
    marginBottom: 16,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 12,
  },
  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  infoLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  infoValue: {
    fontSize: 14,
    color: '#1F2937',
    fontWeight: '500',
  },
  statusActive: {
    color: '#10B981',
  },
  authContainer: {
    padding: 16,
  },
  authCard: {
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
  authTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 8,
    textAlign: 'center',
  },
  authDescription: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 24,
  },
  authButtons: {
    width: '100%',
    gap: 12,
  },
  signInButton: {
    backgroundColor: '#1E40AF',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
  },
  signInButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  signUpButton: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#1E40AF',
  },
  signUpButtonText: {
    color: '#1E40AF',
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