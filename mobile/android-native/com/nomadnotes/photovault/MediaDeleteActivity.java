package com.nomadnotes.photovault;

import android.app.Activity;
import android.content.Intent;
import android.content.IntentSender;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.MediaStore;
import java.util.Collections;

public final class MediaDeleteActivity extends Activity {
    static final String EXTRA_MEDIA_URI = "mediaUri";
    private static final int DELETE_REQUEST = 1;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.R) {
            setResult(Activity.RESULT_CANCELED);
            finish();
            return;
        }

        Uri mediaUri = Uri.parse(getIntent().getStringExtra(EXTRA_MEDIA_URI));
        try {
            IntentSender deleteRequest = MediaStore.createDeleteRequest(
                getContentResolver(),
                Collections.singletonList(mediaUri)
            ).getIntentSender();
            startIntentSenderForResult(deleteRequest, DELETE_REQUEST, null, 0, 0, 0);
        } catch (IntentSender.SendIntentException error) {
            setResult(Activity.RESULT_CANCELED);
            finish();
        } catch (RuntimeException error) {
            setResult(Activity.RESULT_CANCELED);
            finish();
        }
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == DELETE_REQUEST) {
            setResult(resultCode);
            finish();
        }
    }
}
