import React, { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

interface SearchSlideProps {
  onSlideComplete: () => void;
  disabled?: boolean;
}

const SearchSlide: React.FC<SearchSlideProps> = ({
  onSlideComplete,
  disabled = false,
}) => {
  const [pressing, setPressing] = useState(false);
  const [countdown, setCountdown] = useState(3);
  const [buttonEnabled, setButtonEnabled] = useState(true);
  const timerRef = useRef<NodeJS.Timeout>();
  const resetTimerRef = useRef<NodeJS.Timeout>();

  const startCountdown = useCallback(() => {
    if (buttonEnabled && !disabled) {
      timerRef.current = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            setPressing(false);
            setButtonEnabled(false);
            onSlideComplete();
            // Reset button after completion
            resetTimerRef.current = setTimeout(() => {
              setButtonEnabled(true);
              setCountdown(3);
            }, 500);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
  }, [buttonEnabled, disabled, onSlideComplete]);

  const handlePressIn = useCallback(() => {
    setPressing(true);
    startCountdown();
  }, [startCountdown]);

  const handlePressOut = useCallback(() => {
    setPressing(false);
    setCountdown(3);
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    };
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          disabled={!buttonEnabled || disabled}
          style={styles.buttonWrapper}
        >
          <LinearGradient
            colors={['#6C47FF', '#FF3366']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.gradientButton}
          >
            <Text style={styles.buttonText}>
              {pressing ? `Hold ${countdown}s` : 'Start Video Analysis'}
            </Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
  },
  buttonContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonWrapper: {
    width: '100%',
    height: 56,
    borderRadius: 28,
    overflow: 'hidden',
  },
  gradientButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default SearchSlide;
