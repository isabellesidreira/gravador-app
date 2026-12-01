import { AudioModule, RecordingPresets, setAudioModeAsync, useAudioPlayer, useAudioRecorder, useAudioRecorderState } from 'expo-audio';
import { useEffect, useState } from 'react';
import { AccessibilityInfo, Button, StyleSheet, Text, TurboModuleRegistry, View } from 'react-native';
import Toast from 'react-native-toast-message';

export default function App() {

const [permissaoConcedida, setPermissaoConcedida] = useState(false);
const [uriAudio, setUriAudio] = useState(null);

const gravador = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
const estadoGravador = useAudioRecorderState(gravador);
const player = useAudioPlayer(uriAudio || undefined);
const [mensagem, setMensagem] = useState("");

const exibirMensagem = (msg) => {
setMensagem(msg);
setTimeout(() => {
  setMensagem("");
}, 1000);
}
const solicitarPermissaoMicrofone = async () => {
try {
  const resultado = await AudioModule.requestRecordingPermissionsAsync();

  setPermissaoConcedida(resultado.granted);

  if(!resultado.granted) {
exibirMensagem("Para prosseguir, conceda acesso ao microfone");
  } // if
} catch (error) {
  exibirMensagem("Não foi possível solicitar permissão ao microfone: " + error);
} // bloco catch
}

const iniciarGravacao = async  () => {
  try {
    if(!permissaoConcedida){
exibirMensagem("permissão ao microfone não foi concedida");
return;
    } // if

    await setAudioModeAsync({
      allowsRecording: true,
      playsInSilentMode: true
    });

    await gravador.prepareToRecordAsync();
    gravador.record();
  } catch (error) {
    exibirMensagem("Erro ao iniciar gravação: " + error);
  } // catch
}

const pararGravacao = async () => {
  try {
    await gravador.stop();

    const uri = gravador.uri;

    if(uri) {
setUriAudio(uri);
exibirMensagem("Gravação finalizada. Arquivo salvo em: " + uri)
    } // if
    else{
exibirMensagem("O Arquivo da gravação não foi localizado");
    } // else
  } catch (error) {
    exibirMensagem("Erro ao parar gravação: "  + error);
  } // catch
} // parar gravação

const playAudio = async () => {
  try {
    if(!uriAudio) {
exibirMensagem("Nenhum áudio para ser reproduzido");
return;
    }  // if    
    await player.seekTo(0);
    player.play();
  } catch (error) {
    exibirMensagem("Erro ao reproduzir o áudio: " + error);
  } // catch
} // play áudio

useEffect( () => {
solicitarPermissaoMicrofone();
setAudioModeAsync({
  allowsRecording: true,
  playsInSilentMode: true
});
}, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}> APP Gravador </Text>

{mensagem && (
  <View role='alert' aria-live='assertive' style={styles.notificacao}> 
<Text>
  {mensagem}
  </Text>  
</View>
 ) }

<View style={styles.button}>
<Button title={ estadoGravador.isRecording ? "Parar Gravação" : "Iniciar Gravação"}
onPress={estadoGravador.isRecording ? pararGravacao : iniciarGravacao}
/>
</View>
<View style={styles.button}>
<Button title={"Reproduzir Áudio"}
onPress={playAudio}
disabled={!uriAudio}
/>
</View>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    marginBottom: 20
  },
  button: {
    margin: 5,
    width: 150
  },
  notificacao: {
    backgroundColor: "lightblue",
    paddingVertical: 12,
   paddingHorizontal: 18,
   borderRadius: 8,
   margin: 16,
   elevation: 2,
   alignSelf: "center"
  }
});
