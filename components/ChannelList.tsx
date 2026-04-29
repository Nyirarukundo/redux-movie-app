import React from 'react';
import { ScrollView, TouchableOpacity, Image, StyleSheet, View } from 'react-native';
import { Channel } from '../store/slices/movieSlice';

interface ChannelListProps {
  channels: Channel[];
}

const ChannelList: React.FC<ChannelListProps> = ({ channels }) => {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {channels?.map((channel) => (
        <TouchableOpacity key={channel.id} style={styles.channelCard} activeOpacity={0.7}>
          <View style={styles.logoContainer}>
            <Image
              source={{ uri: channel.logo }}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
  channelCard: {
    width: 140,
    height: 80,
    marginHorizontal: 8,
    borderRadius: 20,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
  },
  logoContainer: {
    width: '80%',
    height: '60%',
  },
  logo: {
    width: '100%',
    height: '100%',
  },
});

export default ChannelList;
