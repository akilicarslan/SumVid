import { useSignUp } from '@clerk/clerk-expo';
import { Link, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

export default function SignUpScreen() {
  const { signUp, setActive } = useSignUp();
  const router = useRouter();

  const [emailAddress, setEmailAddress] = useState('');
  const [password, setPassword] = useState('');
  const [pendingVerification, setPendingVerification] = useState(false);
  const [errorMessages, setErrorMessages] = useState<string[]>([]);
  const [modalVisible, setModalVisible] = useState(false);

  const handleSignUp = async () => {
    try {
      if (!signUp) {
        throw new Error('signUp is undefined');
      }
      const signUpAttempt = await signUp.create({
        emailAddress,
        password,
      });

      if (signUpAttempt.status === 'complete') {
        await setActive({ session: signUpAttempt.createdSessionId });
        router.replace('/');
      } else {
        setPendingVerification(true);
      }
    } catch (err: any) {
      console.error(JSON.stringify(err, null, 2));
      if (err.errors) {
        const messages = err.errors.map((error: any) => error.message);
        setErrorMessages(messages);
        setModalVisible(true);
      }
    }
  };

  return (
    <View className='flex-1 items-center justify-center bg-white'>
      <Text className='text-2xl font-bold mb-4'>Sign Up</Text>
      {!pendingVerification && (
        <>
          <TextInput
            autoCapitalize='none'
            value={emailAddress}
            placeholder='Email...'
            onChangeText={(email) => setEmailAddress(email)}
            className='border-2 border-gray-300 rounded-md p-2 w-3/4 mb-4 text-black'
          />
          <TextInput
            value={password}
            placeholder='Password...'
            secureTextEntry={true}
            onChangeText={(password) => setPassword(password)}
            className='border-2 border-gray-300 rounded-md p-2 w-3/4 mb-4 text-black'
          />
          <TouchableOpacity
            onPress={handleSignUp}
            className='bg-blue-500 p-2 w-3/4 mb-4 rounded-md items-center justify-center'
          >
            <Text className='text-white'>Sign Up</Text>
          </TouchableOpacity>
          <View className='flex flex-row items-center justify-center'>
            <Text className='mr-2'>Already have an account?</Text>
            <Link href='/sign-in'>
              <Text className='text-blue-500'>Sign in</Text>
            </Link>
          </View>
        </>
      )}
      <Modal
        animationType='slide'
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => {
          setModalVisible(!modalVisible);
        }}
      >
        <View style={styles.centeredView}>
          <View style={styles.modalView}>
            <Text style={styles.modalText}>Error</Text>
            {errorMessages.map((message, index) => (
              <Text key={index} style={styles.errorMessage}>
                {message}
              </Text>
            ))}
            <TouchableOpacity
              className='mt-5 py-3 px-10 rounded-md justify-center bg-blue-400'
              onPress={() => setModalVisible(!modalVisible)}
            >
              <Text className='text-center text-white'>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  centeredView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 22,
  },
  modalView: {
    margin: 20,
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 35,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalText: {
    marginBottom: 15,
    textAlign: 'center',
    fontWeight: 'bold',
    fontSize: 18,
  },
  errorMessage: {
    marginBottom: 10,
    textAlign: 'center',
    color: 'red',
  },
  closeButton: {
    backgroundColor: '#2196F3',
    borderRadius: 20,
    padding: 10,
    elevation: 2,
  },
  closeButtonText: {
    color: 'white',
    fontWeight: 'bold',
    textAlign: 'center',
  },
});
