import { useState, useRef, useEffect } from "react";

const useSpeechToText = () => {
  const [transcript, setTranscript] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState(null);
  
  const ws = useRef(null);
  const audioContextRef = useRef(null);
  const processorRef = useRef(null);
  const streamRef = useRef(null);
  const finalTranscriptRef = useRef("");
  const userEditedRef = useRef(false); // Nuevo ref para rastrear ediciones manuales

  // Limpieza al desmontar el componente que use el hook
  useEffect(() => {
    return () => {
      stopRecording();
    };
  }, []);

  const startRecording = async () => {
    if (isRecording) return;

    try {
      setIsProcessing(true);
      setError(null);
      userEditedRef.current = false; // Resetear al iniciar nueva grabación
      
      // Configurar WebSocket
      ws.current = new WebSocket("ws://localhost:8000/ws/voz");
      
      ws.current.onopen = () => {
        console.log("WebSocket conectado");
        setIsRecording(true);
        setIsProcessing(false);
      };

      ws.current.onmessage = (event) => {
        const data = JSON.parse(event.data);
        
        if (data.final && data.text) {
          // Solo actualizar si el usuario no ha editado manualmente
          if (!userEditedRef.current) {
            finalTranscriptRef.current += data.text + " ";
            setTranscript(finalTranscriptRef.current);
          }
        } else if (data.partial && !userEditedRef.current) {
          setTranscript(finalTranscriptRef.current + data.partial);
        }
      };
      
      ws.current.onerror = (error) => {
        console.error("WebSocket error:", error);
        setError("Error de conexión con el servidor de voz");
        stopRecording();
        setIsProcessing(false);
      };

      ws.current.onclose = () => {
        console.log("WebSocket cerrado");
        setIsRecording(false);
        setIsProcessing(false);
      };

      // Configurar AudioContext y MediaStream
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      
      const audioContext = new (window.AudioContext || window.webkitAudioContext)({
        sampleRate: 16000,
      });
      audioContextRef.current = audioContext;
      
      const source = audioContext.createMediaStreamSource(stream);
      
      // Configurar AudioWorklet para procesamiento moderno
      try {
        await audioContext.audioWorklet.addModule('audio-processor.js');
        const processor = new AudioWorkletNode(audioContext, 'audio-processor');
        
        processor.port.onmessage = (e) => {
          if (ws.current?.readyState === WebSocket.OPEN) {
            ws.current.send(e.data);
          }
        };
        
        source.connect(processor).connect(audioContext.destination);
        processorRef.current = processor;
      } catch (workletError) {
        console.error("Error con AudioWorklet:", workletError);
        // Fallback a ScriptProcessor (solo para desarrollo)
        console.warn("Usando ScriptProcessor como fallback");
        const processor = audioContext.createScriptProcessor(4096, 1, 1);
        processor.onaudioprocess = (e) => {
          const input = e.inputBuffer.getChannelData(0);
          const buffer = new Int16Array(input.length);
          for (let i = 0; i < input.length; i++) {
            buffer[i] = Math.min(1, input[i]) * 32767;
          }
          if (ws.current?.readyState === WebSocket.OPEN) {
            ws.current.send(buffer.buffer);
          }
        };
        source.connect(processor).connect(audioContext.destination);
        processorRef.current = processor;
      }
    } catch (error) {
      console.error("Error al iniciar grabación:", error);
      setError("Error al acceder al micrófono");
      stopRecording();
      setIsProcessing(false);
    }
  };

  const stopRecording = () => {
    if (!isRecording && !isProcessing) return;
    
    // Cerrar WebSocket
    if (ws.current) {
      if (ws.current.readyState === WebSocket.OPEN) {
        ws.current.close(1000, "Grabación finalizada");
      }
      ws.current = null;
    }
    
    // Detener procesamiento de audio
    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current = null;
    }
    
    // Cerrar AudioContext
    if (audioContextRef.current) {
      if (audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close();
      }
      audioContextRef.current = null;
    }
    
    // Detener stream de audio
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    
    setIsRecording(false);
    setIsProcessing(false);
  };

  // Función para actualizar el transcript manualmente
  const updateTranscript = (newText) => {
    userEditedRef.current = true; // Marcar que el usuario editó manualmente
    finalTranscriptRef.current = newText;
    setTranscript(newText);
  };

  // Función para limpiar el transcript manualmente
  const clearTranscript = () => {
    userEditedRef.current = false;
    finalTranscriptRef.current = "";
    setTranscript("");
  };

  return {
    transcript,
    isRecording,
    isProcessing,
    error,
    startRecording,
    stopRecording,
    updateTranscript, // Nueva función
    clearTranscript
  };
};

export default useSpeechToText;