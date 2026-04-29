import React from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  Image, ScrollView
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store';
import { logout, updateProfilePicture } from '../../store/slices/authSlice';
import { useRouter } from 'expo-router';
import { auth } from '../../config/firebase';
import { signOut } from 'firebase/auth';
import {
  LogOut, ChevronRight, Settings,
  Shield, Camera, Heart as HeartIcon, Clock
} from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';

export default function ProfileScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const { user, profilePicture } = useSelector((state: RootState) => state.auth);
  const { watchedMovies = [], favorites = [] } = useSelector((state: RootState) => state.movies);

  const getInitials = (email: string) => {
    if (!email) return 'U';
    return email.split('@')[0].substring(0, 1).toUpperCase();
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      dispatch(logout());
      router.replace('/login');
    } catch (error: any) {
      alert(error.message);
    }
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });
    if (!result.canceled) {
      dispatch(updateProfilePicture(result.assets[0].uri));
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.avatarContainer}>
            {profilePicture ? (
              <Image source={{ uri: profilePicture }} style={styles.avatar} />
            ) : (
              <View style={[styles.avatar, styles.initialsAvatar]}>
                <Text style={styles.initialsText}>{getInitials(user?.email || '')}</Text>
              </View>
            )}
            <TouchableOpacity style={styles.editButton} onPress={pickImage}>
              <Camera size={18} color="#fff" />
            </TouchableOpacity>
          </View>
          <Text style={styles.name}>{user?.displayName || 'User'}</Text>
          <Text style={styles.email}>{user?.email || 'user@example.com'}</Text>

          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{watchedMovies.length}</Text>
              <Text style={styles.statLabel}>Watched</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{favorites.length}</Text>
              <Text style={styles.statLabel}>Favorites</Text>
            </View>
          </View>
        </View>

        <View style={styles.menu}>
          <Text style={styles.menuTitle}>Personal</Text>

          <TouchableOpacity style={styles.menuItem} onPress={() => router.push('/(tabs)/history')}>
            <View style={styles.menuLeft}>
              <Clock size={22} color="#3A86FF" />
              <Text style={styles.menuText}>Watch History</Text>
            </View>
            <ChevronRight size={20} color="#ccc" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem} onPress={() => router.push('/(tabs)/favorites')}>
            <View style={styles.menuLeft}>
              <HeartIcon size={22} color="#FF4D6D" />
              <Text style={styles.menuText}>My Favorites</Text>
            </View>
            <ChevronRight size={20} color="#ccc" />
          </TouchableOpacity>

          <Text style={[styles.menuTitle, { marginTop: 20 }]}>Settings</Text>

          <TouchableOpacity style={styles.menuItem}>
            <View style={styles.menuLeft}>
              <Settings size={22} color="#666" />
              <Text style={styles.menuText}>App Settings</Text>
            </View>
            <ChevronRight size={20} color="#ccc" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem}>
            <View style={styles.menuLeft}>
              <Shield size={22} color="#666" />
              <Text style={styles.menuText}>Privacy & Security</Text>
            </View>
            <ChevronRight size={20} color="#ccc" />
          </TouchableOpacity>

          <TouchableOpacity style={[styles.menuItem, styles.logoutItem]} onPress={handleLogout}>
            <View style={styles.menuLeft}>
              <LogOut size={22} color="#FF4D6D" />
              <Text style={[styles.menuText, { color: '#FF4D6D' }]}>Logout</Text>
            </View>
            <ChevronRight size={20} color="#FF4D6D" />
          </TouchableOpacity>
        </View>
        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  header: {
    alignItems: 'center',
    paddingVertical: 40,
    backgroundColor: '#fff',
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },
  avatarContainer: { position: 'relative', marginBottom: 15 },
  avatar: { width: 100, height: 100, borderRadius: 50, borderWidth: 3, borderColor: '#3A86FF' },
  initialsAvatar: { backgroundColor: '#3A86FF', justifyContent: 'center', alignItems: 'center' },
  initialsText: { color: '#fff', fontSize: 40, fontWeight: 'bold' },
  editButton: {
    position: 'absolute', bottom: 0, right: 0,
    backgroundColor: '#8338EC', width: 34, height: 34,
    borderRadius: 17, justifyContent: 'center', alignItems: 'center',
    borderWidth: 2, borderColor: '#fff',
  },
  name: { fontSize: 24, fontWeight: 'bold', color: '#1A1A1A' },
  email: { fontSize: 14, color: '#666', marginTop: 5 },
  statsContainer: {
    flexDirection: 'row', alignItems: 'center',
    marginTop: 30, width: '80%', justifyContent: 'center', gap: 40,
  },
  statItem: { alignItems: 'center' },
  statNumber: { fontSize: 20, fontWeight: 'bold', color: '#1A1A1A' },
  statLabel: { fontSize: 12, color: '#999', marginTop: 4 },
  statDivider: { width: 1, height: 30, backgroundColor: '#eee' },
  menu: { marginTop: 20, paddingHorizontal: 20 },
  menuTitle: {
    fontSize: 14, fontWeight: 'bold', color: '#999',
    marginLeft: 5, marginBottom: 10, textTransform: 'uppercase',
  },
  menuItem: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', backgroundColor: '#fff',
    padding: 18, borderRadius: 15, marginBottom: 10,
    elevation: 2, shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05, shadowRadius: 5,
  },
  menuLeft: { flexDirection: 'row', alignItems: 'center', gap: 15 },
  menuText: { fontSize: 16, fontWeight: '600', color: '#333' },
  logoutItem: { marginTop: 10, borderWidth: 1, borderColor: 'rgba(255, 77, 109, 0.2)' },
});
