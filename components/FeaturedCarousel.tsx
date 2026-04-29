import React, { useEffect, useRef } from 'react';
import { View, Text, FlatList, ImageBackground, StyleSheet, Dimensions, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { IMAGE_BASE_URL, Movie, toggleFavoriteAsync } from '../store/slices/movieSlice';
import { useRouter } from 'expo-router';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../store';
import { Heart } from 'lucide-react-native';

const { width } = Dimensions.get('window');
const ITEM_WIDTH = width * 0.85;

interface FeaturedCarouselProps {
  items: Movie[];
  autoIndex?: number;
}

const FeaturedCarousel: React.FC<FeaturedCarouselProps> = ({ items, autoIndex = 0 }) => {
  const router = useRouter();
  const dispatch = useDispatch();
  const flatListRef = useRef<FlatList>(null);
  const { favorites } = useSelector((state: RootState) => state.movies);

  useEffect(() => {
    if (items.length > 0 && flatListRef.current) {
      flatListRef.current.scrollToIndex({
        index: autoIndex % items.length,
        animated: true,
      });
    }
  }, [autoIndex, items.length]);

  if (!items || items.length === 0) return null;

  const renderItem = ({ item }: { item: Movie }) => {
    const isFavorite = favorites.some((f) => f.id === item.id);
    return (
      <TouchableOpacity 
        activeOpacity={0.9} 
        style={styles.cardContainer}
        onPress={() => router.push(`/movie/${item.id}`)}
      >
        <ImageBackground
          source={{ uri: `${IMAGE_BASE_URL}${item.poster_path}` }}
          style={styles.image}
          imageStyle={{ borderRadius: 30 }}
        >
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.8)']}
            style={styles.gradient}
          >
            <View style={styles.content}>
              <Text style={styles.title} numberOfLines={2}>{item.title || item.name}</Text>
              <View style={styles.footerRow}>
                <View style={styles.badgeContainer}>
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>EN 3D</Text>
                  </View>
                  <Text style={styles.ratingText}>⭐ {item.vote_average.toFixed(1)}</Text>
                </View>
                <TouchableOpacity 
                  style={styles.heartButton} 
                  onPress={(e) => {
                    e.stopPropagation();
                    dispatch(toggleFavoriteAsync(item) as any);
                  }}
                >
                  <Heart size={24} color={isFavorite ? '#FF4D6D' : '#fff'} fill={isFavorite ? '#FF4D6D' : 'transparent'} />
                </TouchableOpacity>
              </View>
            </View>
          </LinearGradient>
        </ImageBackground>
      </TouchableOpacity>
    );
  };

  return (
    <FlatList
      ref={flatListRef}
      data={items}
      horizontal
      renderItem={renderItem}
      keyExtractor={(item) => item.id.toString()}
      showsHorizontalScrollIndicator={false}
      snapToInterval={ITEM_WIDTH + 20}
      decelerationRate="fast"
      contentContainerStyle={styles.container}
      getItemLayout={(data, index) => ({
        length: ITEM_WIDTH + 20,
        offset: (ITEM_WIDTH + 20) * index,
        index,
      })}
    />
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  cardContainer: {
    width: ITEM_WIDTH,
    height: 450,
    marginHorizontal: 10,
    borderRadius: 30,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    backgroundColor: '#000',
  },
  image: {
    width: '100%',
    height: '100%',
    justifyContent: 'flex-end',
  },
  gradient: {
    height: '60%',
    justifyContent: 'flex-end',
    padding: 25,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  content: {
    marginBottom: 10,
  },
  title: {
    color: '#fff',
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 10,
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: -1, height: 1 },
    textShadowRadius: 10,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  badgeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  badge: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
    marginRight: 15,
  },
  badgeText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  ratingText: {
    color: '#FFD700',
    fontSize: 16,
    fontWeight: 'bold',
  },
  heartButton: {
    width: 45,
    height: 45,
    borderRadius: 22.5,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  }
});

export default FeaturedCarousel;
