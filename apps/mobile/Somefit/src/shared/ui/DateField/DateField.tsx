import React, { useState } from 'react';
import { View, Pressable } from 'react-native';
import DateTimePicker, {
  type DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { Typography, formatedDate } from '@somefit/core-ui';

/**
 * DateField Props
 */
interface IDateFieldProps {
  /** 필드 라벨 */
  label: string;
  /** 선택 전 안내 문구 */
  placeholder: string;
  /** 선택된 날짜 (YYYY-MM-DD) */
  value?: string;
  /** 날짜 선택 콜백 (YYYY-MM-DD) */
  onChange: (date: string) => void;
}

/** 선택값이 없을 때 피커가 처음 보여줄 날짜 */
const DEFAULT_PICKER_DATE = new Date(2000, 0, 1);

/**
 * # DateField
 * ---
 * - 간단설명: 라벨 + 탭하면 네이티브 날짜 선택기가 열리는 생년월일 입력 필드
 * - 제약사항 및 특이사항:
 *   - 미래 날짜는 고를 수 없다 (생년월일 전용)
 *   - 선택값은 YYYY-MM-DD 문자열로만 올려보낸다
 * ---
 * @param label 필드 라벨
 * @param placeholder 선택 전 안내 문구
 * @param value 선택된 날짜 (YYYY-MM-DD)
 * @param onChange 날짜 선택 콜백
 * ---
 * @example
 * <DateField label="생년월일" placeholder="생년월일 선택" value={birthDate} onChange={setBirthDate} />
 */
export function DateField({
  label,
  placeholder,
  value,
  onChange,
}: IDateFieldProps) {
  const [pickerVisible, setPickerVisible] = useState(false);

  const handleChange = (event: DateTimePickerEvent, date?: Date) => {
    setPickerVisible(false);
    if (event.type === 'dismissed' || !date) return;
    onChange(formatedDate(date));
  };

  return (
    <View className="w-full gap-sm">
      <Typography variant="caption">{label}</Typography>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={placeholder}
        onPress={() => setPickerVisible(true)}
        className="h-[42px] justify-center rounded-md bg-background px-md active:opacity-80"
      >
        <Typography
          variant="caption"
          className={value ? 'text-text-primary' : 'text-text-placeholder'}
        >
          {value || placeholder}
        </Typography>
      </Pressable>

      {pickerVisible ? (
        <DateTimePicker
          value={value ? new Date(value) : DEFAULT_PICKER_DATE}
          mode="date"
          display="spinner"
          maximumDate={new Date()}
          onChange={handleChange}
        />
      ) : null}
    </View>
  );
}
