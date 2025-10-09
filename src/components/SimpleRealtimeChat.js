import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '../utils/supabaseClient';
import { uploadFileToCloudinary } from '../utils/cloudinary';

const SimpleRealtimeChat = ({ chatId, currentUserId }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef(null);

  // Fetch messages
  useEffect(() => {
    if (!chatId) return;

    let isMounted = true;

    const fetchMessages = async () => {
      try {
        const { data, error } = await supabase
          .from('messages')
          .select('*')
          .eq('chat_id', chatId)
          .order('created_at', { ascending: true });
        
        if (!isMounted) return;
        
        if (error) {
          console.error('Error fetching messages:', error);
          return;
        }
        
        setMessages(data || []);
      } catch (err) {
        console.error('Unexpected error:', err);
      }
    };

    fetchMessages();
    
    return () => {
      isMounted = false;
    };
  }, [chatId]);

  // Real-time subscription
  useEffect(() => {
    if (!chatId) return;

    let isMounted = true;
    let channel;

    const setupRealtime = async () => {
      try {
        // Create a simple channel without presence for basic chat
        channel = supabase.channel(`simple-chat-${chatId}`);

        // Handle new messages
        channel
          .on('postgres_changes', {
            event: 'INSERT',
            schema: 'public',
            table: 'messages',
            filter: `chat_id=eq.${chatId}`
          }, (payload) => {
            if (!isMounted) return;
            
            setMessages(prev => {
              const exists = prev.some(msg => msg.id === payload.new.id);
              return exists ? prev : [...prev, payload.new];
            });
          });

        // Subscribe to the channel
        const subscription = channel.subscribe(status => {
          if (status === 'CHANNEL_ERROR') {
            console.error('Channel error, attempting to resubscribe...');
          }
        });

        return () => {
          if (subscription) {
            supabase.removeChannel(subscription);
          }
        };
        
      } catch (err) {
        console.error('Error setting up real-time subscription:', err);
      }
    };

    // Setup real-time updates
    const cleanup = setupRealtime();

    // Cleanup function
    return () => {
      isMounted = false;
      if (typeof cleanup === 'function') {
        cleanup();
      }
    };
  }, [chatId]);

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Check file type
    if (!file.type.startsWith('video/')) {
      alert('กรุณาอัปโหลดไฟล์วิดีโอเท่านั้น (เช่น .mp4, .mov)');
      return;
    }

    // Check file size (50MB limit)
    const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB
    if (file.size > MAX_FILE_SIZE) {
      alert(`ขนาดไฟล์วิดีโอต้องไม่เกิน ${MAX_FILE_SIZE / (1024 * 1024)}MB`);
      return;
    }

    setIsUploading(true);
    
    try {
      console.log('Starting video upload...');
      const videoUrl = await uploadFileToCloudinary(file);
      
      console.log('Video uploaded, saving message...');
      const { error } = await supabase
        .from('messages')
        .insert({
          chat_id: chatId,
          sender_id: currentUserId,
          type: 'video',
          content: videoUrl,
          metadata: {
            fileName: file.name,
            fileSize: file.size,
            fileType: file.type,
            source: 'cloudinary',
            uploadedAt: new Date().toISOString()
          },
          created_at: new Date().toISOString()
        });

      if (error) throw error;
      
      console.log('Message with video saved successfully');
      
    } catch (error) {
      console.error('Error in handleFileChange:', error);
      
      let errorMessage = 'อัปโหลดวิดีโอไม่สำเร็จ';
      
      if (error.message.includes('timed out')) {
        errorMessage = 'การอัปโหลดใช้เวลานานเกินไป กรุณาลองใหม่อีกครั้ง';
      } else if (error.message.includes('internet connection')) {
        errorMessage = 'ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์ได้ กรุณาตรวจสอบการเชื่อมต่ออินเทอร์เน็ต';
      } else if (error.message.includes('413')) {
        errorMessage = 'ขนาดไฟล์ใหญ่เกินไป กรุณาเลือกไฟล์ที่เล็กกว่า';
      }
      
      alert(`${errorMessage} (${error.message || 'ไม่ทราบสาเหตุ'})`);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const sendMessage = async () => {
    if ((!newMessage.trim() && !isUploading) || !chatId || !currentUserId || isLoading) return;

    const messageToSend = newMessage.trim();
    setNewMessage('');
    setIsLoading(true);

    try {
      await supabase
        .from('messages')
        .insert({
          chat_id: chatId,
          sender_id: currentUserId,
          type: 'text',
          content: messageToSend,
          created_at: new Date().toISOString()
        });
    } catch (err) {
      console.error('Error sending message:', err);
      setNewMessage(messageToSend);
      alert('Failed to send message. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="flex flex-col h-96 border rounded-lg bg-white">
      <div className="p-3 border-b bg-gray-50">
        <h3 className="font-semibold">Simple Real-time Chat Test</h3>
        <p className="text-sm text-gray-600">Chat ID: {chatId}</p>
      </div>
      
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`p-2 rounded-lg max-w-lg ${
              msg.sender_id === currentUserId
                ? 'bg-blue-500 text-white ml-auto'
                : 'bg-gray-200 text-gray-800'
            }`}
          >
            {msg.type === 'video' ? (
              <div className="mt-1">
                <video 
                  controls 
                  className="max-w-full rounded-lg"
                  onError={(e) => {
                    e.target.parentNode.innerHTML = 'ไม่สามารถโหลดวิดีโอได้';
                  }}
                  preload="metadata"
                  poster={msg.content.replace(/\.(mp4|mov|webm)$/, '.jpg')} // Try to show thumbnail if available
                >
                  <source src={msg.content} type="video/mp4" />
                  เบราว์เซอร์ของคุณไม่รองรับการเล่นวิดีโอ
                </video>
                <p className="text-xs mt-1 truncate">
                  {msg.metadata?.fileName || 'Video'}
                </p>
              </div>
            ) : (
              <p className="text-sm break-words">{msg.content}</p>
            )}
            <p className="text-xs opacity-70 mt-1">
              {new Date(msg.created_at).toLocaleTimeString()}
            </p>
          </div>
        ))}
      </div>

      <div className="p-3 border-t flex flex-col gap-2">
        <div className="flex gap-2">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type a message..."
            className="flex-1 p-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            disabled={isLoading || isUploading}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 disabled:bg-gray-100 disabled:text-gray-400"
            disabled={isLoading || isUploading}
            title="Attach video"
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="video/*"
              className="hidden"
              disabled={isUploading}
            />
            🎥
          </button>
          <button
            onClick={sendMessage}
            disabled={(!newMessage.trim() && !isUploading) || isLoading}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-400"
          >
            {isLoading ? 'Sending...' : 'Send'}
          </button>
        </div>
        {isUploading && (
          <div className="text-sm text-gray-500 flex items-center">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500 mr-2"></div>
            Uploading video...
          </div>
        )}
      </div>
    </div>
  );
};

export default SimpleRealtimeChat;
