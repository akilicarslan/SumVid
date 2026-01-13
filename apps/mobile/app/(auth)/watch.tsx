import { useUser } from '@clerk/clerk-expo';
import { useState } from 'react';
import { Button, StyleSheet, Text, TextInput, View } from 'react-native';

const Profile = () => {
  const { user } = useUser();
  const [firstName, setFirstName] = useState(user?.firstName ?? '');
  const [lastName, setLastName] = useState(user?.lastName ?? '');

  const onSaveUser = async () => {
    try {
      // Use optional chaining and provide a fallback
      const result =
        (await user?.update({
          firstName: firstName,
          lastName: lastName,
        })) ?? null;
      console.log('🚀 ~ file: profile.tsx:16 ~ onSaveUser ~ result:', result);
    } catch (e) {
      console.log(
        '🚀 ~ file: profile.tsx:18 ~ onSaveUser ~ e',
        JSON.stringify(e),
      );
    }
  };

  return (
    <View style={styles.container}>
      <Text style={{ textAlign: 'center' }}>
        Good morning {user?.firstName ?? ''} {user?.lastName ?? ''}!
      </Text>

      <TextInput
        placeholder='First Name'
        value={firstName}
        onChangeText={setFirstName}
        style={styles.inputField}
      />
      <TextInput
        placeholder='Last Name'
        value={lastName}
        onChangeText={setLastName}
        style={styles.inputField}
      />
      <Button
        onPress={onSaveUser}
        title='Update account'
        color={'#6c47ff'}
      ></Button>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 40,
  },
  inputField: {
    marginVertical: 4,
    height: 50,
    borderWidth: 1,
    borderColor: '#6c47ff',
    borderRadius: 4,
    padding: 10,
    backgroundColor: '#fff',
  },
});

export default Profile;
