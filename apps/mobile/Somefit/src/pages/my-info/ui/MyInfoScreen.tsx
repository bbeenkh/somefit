import React from 'react';
import { View, ScrollView } from 'react-native';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { Typography, Button } from '@somefit/core-ui';
import { withLayout } from '@/shared/ui/ScreenLayout';
import { AppHeader } from '@/shared/ui/AppHeader';
import { ProfileFieldList } from '@/widgets/profile-form';
import { useProfileStore } from '@/entities/user';
import type { MyInfoStackParamList } from '@/shared/types';

/**
 * # MyInfoScreen
 * ---
 * - 간단설명: 내 정보 탭 루트 — 등록된 내 정보를 보여주고 없으면 등록을 안내한다
 * - 제약사항 및 특이사항:
 *   - 내 정보는 1개만 등록 가능하므로 등록 후에는 추가 대신 수정만 제공한다
 *   - 수정은 기존 값을 draft로 넘겨 같은 2단계 폼을 재사용한다
 */
function MyInfoScreenBase() {
  const navigation = useNavigation<NavigationProp<MyInfoStackParamList>>();
  const profile = useProfileStore(state => state.profile);

  return (
    <View className="flex-1 bg-surface">
      <AppHeader />

      <ScrollView contentContainerClassName="gap-gutter px-gutter py-lg">
        <Typography variant="h3" className="w-full">
          내 정보
        </Typography>

        {profile ? (
          <>
            <ProfileFieldList profile={profile} />
            <Button
              variant="secondary"
              size="lg"
              className="w-full items-center justify-center"
              onPress={() =>
                navigation.navigate('MyInfoStep1', { draft: profile })
              }
            >
              <Typography variant="body" className="text-primary">
                정보 수정
              </Typography>
            </Button>
          </>
        ) : (
          <View className="w-full gap-gutter rounded-xl border border-primary bg-surface-dim p-gutter">
            <Typography variant="caption" className="text-text-secondary">
              내 정보
            </Typography>
            <View className="w-full gap-sm">
              <Typography variant="caption" className="w-full">
                아직 등록된 내 정보가 없어요
              </Typography>
              <Typography
                variant="caption"
                className="w-full text-text-secondary"
              >
                내 정보를 등록해야 대화를 시작할 수 있어요.
              </Typography>
            </View>
            <Button
              variant="primary"
              size="lg"
              className="w-full items-center justify-center"
              onPress={() => navigation.navigate('MyInfoStep1')}
            >
              <Typography variant="body" className="text-on-primary">
                내 정보 등록하기
              </Typography>
            </Button>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

export const MyInfoScreen = withLayout(MyInfoScreenBase);
