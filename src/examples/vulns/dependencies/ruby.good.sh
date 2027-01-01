bundle config set frozen true
bundle install  # exactly what Gemfile.lock says
bundle audit check --update  # known holes
