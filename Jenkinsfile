pipeline {
  agent any
  environment {
    DOCKERHUB_CREDENTIALS = credentials('Dockerhub_credentials')
  }
  stages {
    stage('SCM') {
    checkout scm
  }
    stage('Build') {
      steps {
        sh 'docker build -t sofieneproservices/back-end:back-1.0 .'
      }
    }
    stage('Login') {
      steps {
        sh 'echo $DOCKERHUB_CREDENTIALS_PSW | docker login -u $DOCKERHUB_CREDENTIALS_USR --password-stdin'
      }
    }
    stage('Push') {
      steps {
        sh 'docker push sofieneproservices/back-end:back-1.0'
      }
    }
  }
  post {
    always {
      sh 'docker logout'
    }
  }
}
