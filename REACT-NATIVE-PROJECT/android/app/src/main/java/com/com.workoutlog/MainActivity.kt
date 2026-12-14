package com.workoutlog

import android.os.Build
import android.os.Bundle
import android.view.View
import android.view.autofill.AutofillManager
import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.defaults.DefaultReactActivityDelegate

class MainActivity : ReactActivity() {

  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(null)
    disableAutofillOnRoot()
  }

  override fun onPostCreate(savedInstanceState: Bundle?) {
    super.onPostCreate(savedInstanceState)
    disableAutofillOnRoot()
  }

  private fun disableAutofillOnRoot() {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      window.decorView.importantForAutofill =
          View.IMPORTANT_FOR_AUTOFILL_NO_EXCLUDE_DESCENDANTS
      findViewById<View>(android.R.id.content)?.importantForAutofill =
          View.IMPORTANT_FOR_AUTOFILL_NO_EXCLUDE_DESCENDANTS
      getSystemService(AutofillManager::class.java)?.cancel()
    }
  }

  /**
   * Returns the name of the main component registered from JavaScript. This is used to schedule
   * rendering of the component.
   */
  override fun getMainComponentName(): String = "WorkoutLog"

  /**
   * Returns the instance of the [ReactActivityDelegate].
   */
  override fun createReactActivityDelegate(): ReactActivityDelegate =
      DefaultReactActivityDelegate(this, mainComponentName)
}
