import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  Modal,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';

interface Option {
  label: string;
  value: string;
}

interface DropdownProps {
  value: string;
  onChange: (value: any) => void;
  options: Option[];
  label: string;
}

const Dropdown: React.FC<DropdownProps> = ({
  value,
  onChange,
  options,
  label,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const selectedOption = options.find((opt) => opt.value === value);

  return (
    <View>
      <TouchableOpacity
        onPress={() => setIsOpen(true)}
        className='flex-row items-center bg-gray-100 rounded-lg px-3 py-2'
      >
        <Text className='font-libre text-gray-700 mr-2'>
          {selectedOption?.label || label}
        </Text>
        <Ionicons name='chevron-down' size={16} color='#666' />
      </TouchableOpacity>

      <Modal
        visible={isOpen}
        transparent={true}
        animationType='fade'
        onRequestClose={() => setIsOpen(false)}
      >
        <TouchableWithoutFeedback onPress={() => setIsOpen(false)}>
          <View className='flex-1 bg-black/50 justify-center items-center'>
            <View className='bg-white rounded-lg w-[80%] overflow-hidden'>
              {options.map((option) => (
                <TouchableOpacity
                  key={option.value}
                  onPress={() => {
                    onChange(option.value);
                    setIsOpen(false);
                  }}
                  className={`p-4 border-b border-gray-100 ${
                    value === option.value ? 'bg-blue-50' : ''
                  }`}
                >
                  <Text
                    className={`font-libre ${
                      value === option.value
                        ? 'text-blue-500 font-bold'
                        : 'text-gray-700'
                    }`}
                  >
                    {option.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </View>
  );
};

export default Dropdown;
