pipeline {
  agent any
  environment {
    DOCKERHUB_CREDENTIALS = credentials('Dockerhub_credentials')
    // Generate a dynamic version based on the current build number
    IMAGE_VERSION = "backend-1.0.${BUILD_NUMBER}"
  }
  stages {
    stage('Build') {
      steps {
        script {
          // Build the Docker image with a dynamic version
          sh "docker build -t sofieneproservices/square-app:${IMAGE_VERSION} ."
        }
      }
    }
    stage('Login') {
      steps {
        sh 'echo $DOCKERHUB_CREDENTIALS_PSW | docker login -u $DOCKERHUB_CREDENTIALS_USR --password-stdin'
      }
    }
    stage('Push') {
      steps {
        // Push the Docker image with the dynamic version
        sh "docker push sofieneproservices/square-app:${IMAGE_VERSION}"
      }
    }
  }
  post {
    always {
      sh 'docker logout'
    }
  }
}
