import React, { useMemo } from 'react';
import { View, Text, Image, StyleSheet, Pressable, useWindowDimensions } from 'react-native';
import { Screen } from '../components/Screen';
import { colors, type, space } from '../theme';

const ADMIN_PIC = require('../../assets/admin.jpeg');
const ADMIN_NAME = 'Ajith';

// Shown after signup — "get yourself approved first"
const SIGNUP_TITLE = 'Njan approve cheythale\nkeruvaan pattoolla 😎';
const SIGNUP_SUB   = `${ADMIN_NAME} ningalude request kandu — approve cheythaal appil keri varraam 🤘`;

// Shown when a pending user tries to login — random filmy ones, pick one each time
const LOGIN_MSGS = [
  {
    title: 'Veranam veranam,\nMr. Induchoodan 🕶️',
    sub: `${ADMIN_NAME} ippo approve akkittilla da... kaathirunnu nokku, samsaram manassilaakum 🫠`,
  },    
  {
    title: 'Evideyaada ninne\nkaaNum 👀',
    sub: `App-il keri varanam ennu thonnunno? ${ADMIN_NAME} sir-nte mood venam da — kaathirik 😂`,
  },
  {
    title: 'Ithu njan alla\ntheerumaanikkunnath 😤',
    sub: `${ADMIN_NAME}-nte kaiyilaan remote — approve cheyyum, cheyyum... maybe 😅`,
  },
  {
    title: 'Ivide kaathirich\nirunnollu da 🪑',
    sub: `${ADMIN_NAME} uyarnnirippaan — approve signal kittumbol nee ariyum 🔥`,
  },
];

export function WaitingScreen({ onBack, variant = 'signup' }: { onBack: () => void; variant?: 'signup' | 'login' }) {
  const { height } = useWindowDimensions();
  const imgHeight = Math.round(height * 0.45);

  // Pick a random login message once per render (stable via useMemo)
  const loginMsg = useMemo(() => LOGIN_MSGS[Math.floor(Math.random() * LOGIN_MSGS.length)], []);

  const title = variant === 'login' ? loginMsg.title : SIGNUP_TITLE;
  const sub   = variant === 'login' ? loginMsg.sub   : SIGNUP_SUB;

  return (
    <Screen padded={false}>
      <View style={styles.content}>
        <View style={[styles.imgWrap, { height: imgHeight }]}>
          <Image source={ADMIN_PIC} style={styles.img} resizeMode="contain" />
        </View>
        <View style={styles.textBlock}>
          <Text style={[type.h1, { textAlign: 'center' }]}>{title}</Text>
          <Text style={[type.body, styles.note]}>{sub}</Text>
        </View>
      </View>
      <Pressable onPress={onBack} style={styles.backLink}>
        <Text style={styles.backTxt}>back to login</Text>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.xl },
  imgWrap: { width: '100%' },
  img: { width: '100%', height: '100%' },
  textBlock: { marginTop: space.lg, alignItems: 'center' },
  note: { textAlign: 'center', marginTop: space.md, color: colors.inkMuted },
  backLink: { alignItems: 'center', paddingBottom: space.xxl, paddingTop: space.md },
  backTxt: { fontFamily: 'Inter_400Regular', fontSize: 13, color: colors.inkMuted, textDecorationLine: 'underline' },
});
